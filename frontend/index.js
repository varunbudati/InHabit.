
import * as THREE from "three";
import { OrbitControls } from 'jsm/controls/OrbitControls.js';

import getStarfield from "./src/getStarfield.js";
import { getFresnelMat } from "./src/getFresnelMat.js";

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const earthGroup = new THREE.Group();
earthGroup.rotation.z = -23.4 * Math.PI / 180;
scene.add(earthGroup);
new OrbitControls(camera, renderer.domElement);
const detail = 12;
const loader = new THREE.TextureLoader();
const geometry = new THREE.IcosahedronGeometry(1, detail);
const material = new THREE.MeshPhongMaterial({
  map: loader.load("./textures/00_earthmap1k.jpg"),
  specularMap: loader.load("./textures/02_earthspec1k.jpg"),
  bumpMap: loader.load("./textures/01_earthbump1k.jpg"),
  bumpScale: 0.04,
});

const earthMesh = new THREE.Mesh(geometry, material);
earthGroup.add(earthMesh);

const lightsMat = new THREE.MeshBasicMaterial({
  map: loader.load("./textures/03_earthlights1k.jpg"),
  blending: THREE.AdditiveBlending,
});
const lightsMesh = new THREE.Mesh(geometry, lightsMat);
earthGroup.add(lightsMesh);

const cloudsMat = new THREE.MeshStandardMaterial({
  map: loader.load("./textures/04_earthcloudmap.jpg"),
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  alphaMap: loader.load('./textures/05_earthcloudmaptrans.jpg'),
  
});
const cloudsMesh = new THREE.Mesh(geometry, cloudsMat);
cloudsMesh.scale.setScalar(1.003);
earthGroup.add(cloudsMesh);

const fresnelMat = getFresnelMat();
const glowMesh = new THREE.Mesh(geometry, fresnelMat);
glowMesh.scale.setScalar(1.01);
earthGroup.add(glowMesh);

const stars = getStarfield({numStars: 2000});
scene.add(stars);

const sunLight = new THREE.DirectionalLight(0xffffff, 2.0);
sunLight.position.set(-2, 0.5, 1.5);
scene.add(sunLight);

function animate() {
  requestAnimationFrame(animate);

  earthMesh.rotation.y += 0.002;
  lightsMesh.rotation.y += 0.002;
  cloudsMesh.rotation.y += 0.0023;
  glowMesh.rotation.y += 0.002;
  stars.rotation.y -= 0.0002;
  renderer.render(scene, camera);
}

animate();

function handleWindowResize () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', handleWindowResize, false);


const API_BASE = 'http://localhost:8000';

document.addEventListener('DOMContentLoaded', async () => {
  const messageBox = document.getElementById('message-box');
  const messageInput = document.getElementById('messageInput');
  const sendButton = document.getElementById('sendButton');
  const clearButton = document.getElementById('clearButton');
  const mapContainer = document.getElementById('map-container');
  const mapSearchInput = document.getElementById('map-search-input');
  const mapSearchBtn = document.getElementById('map-search-btn');

  let map;
  let currentLocation;
  let mapboxToken = '';

  // The Mapbox token is provided by the backend /config endpoint.
  try {
    const res = await fetch(`${API_BASE}/config`);
    const cfg = await res.json();
    mapboxToken = cfg.mapboxToken || '';
  } catch (error) {
    console.warn('Could not load /config from the backend:', error.message);
  }
  if (mapboxToken) {
    mapboxgl.accessToken = mapboxToken;
  } else {
    console.warn('No Mapbox token configured. Set MAPBOX_TOKEN on the backend to enable the map.');
  }

  function showMap() {
    if (!mapboxToken) {
      console.warn('Map unavailable: MAPBOX_TOKEN is not set.');
      return;
    }
    mapContainer.style.display = 'block';
    if (!map) {
      map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [-80.413, 37.29],
        zoom: 9
      });
    }
    if (currentLocation) {
      map.flyTo({ center: currentLocation, zoom: 14 });
      new mapboxgl.Marker().setLngLat(currentLocation).addTo(map);
    }
  }

  function hideMap() {
    mapContainer.style.display = 'none';
  }

  function updateMapLocation(location) {
    if (!mapboxToken) return;
    const mapboxClient = mapboxSdk({ accessToken: mapboxToken });
    mapboxClient.geocoding
      .forwardGeocode({ query: location, limit: 1 })
      .send()
      .then(response => {
        const match = response.body.features[0];
        if (match) {
          currentLocation = match.center;
          if (map) {
            map.flyTo({ center: currentLocation, zoom: 14 });
            new mapboxgl.Marker().setLngLat(currentLocation).addTo(map);
          }
        }
      })
      .catch(error => console.error('Geocoding error:', error));
  }

  function displayMessage(message, sender) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', sender);

    if (sender === 'bot') {
      let formattedMessage = message.replace(/\n/g, '<br>');
      formattedMessage = formattedMessage.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      messageElement.innerHTML = formattedMessage;
    } else {
      messageElement.textContent = message;
    }

    messageBox.appendChild(messageElement);
    messageElement.scrollIntoView({ behavior: 'smooth' });
  }

  async function sendMessage(message) {
    displayMessage(message, 'user');

    try {
      const response = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || `HTTP ${response.status}`);
      }
      displayMessage(data.response, 'bot');

      const locationMatch = message.match(/in\s+(.+)/i);
      if (locationMatch) {
        updateMapLocation(locationMatch[1]);
      }
    } catch (error) {
      console.error('Error:', error);
      displayMessage(`Sorry, an error occurred: ${error.message}`, 'bot');
    }
  }

  function submitInput() {
    const message = messageInput.value.trim();
    if (message) {
      messageInput.value = '';
      sendMessage(message);
    }
  }

  sendButton.addEventListener('click', submitInput);
  messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') submitInput();
  });

  clearButton.addEventListener('click', async () => {
    try {
      await fetch(`${API_BASE}/clear`, { method: 'POST' });
      messageBox.innerHTML = '';
    } catch (error) {
      console.error('Error clearing conversation:', error);
    }
  });

  document.getElementById('show-map-btn').addEventListener('click', showMap);
  document.getElementById('close-map-btn').addEventListener('click', hideMap);

  function searchMap() {
    const query = mapSearchInput.value.trim();
    if (query) updateMapLocation(query);
  }
  mapSearchBtn.addEventListener('click', searchMap);
  mapSearchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchMap();
  });
});
