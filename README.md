Virginia Tech Hackathon 2024

## Setup and run

1. Create a virtual environment and install the backend dependencies (Python 3.12+):

   ```
   python -m venv .venv
   .venv\Scripts\activate        # macOS/Linux: source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. Copy `.env.example` to `.env` and fill in:
   - `GROQ_API_KEY`: your Groq API key (required for chat).
   - `MAPBOX_TOKEN`: a Mapbox public token (`pk.`), served to the frontend through `GET /config`. Without it the chat works and the map is disabled.

3. Start the backend from the repo root:

   ```
   uvicorn app:app --app-dir backend --port 8000
   ```

4. Open http://localhost:8000/ in a browser. The backend serves the `frontend/` folder. The frontend talks to the API at `http://localhost:8000`, so if you serve `frontend/` with another static server, keep the backend on port 8000.

API: `POST /analyze` (`{"message": "..."}`), `POST /clear` (reset the conversation), `GET /config`.

Members: 
   - Mridula Thulasiraman
   - Varun 
   - Sarah
   - Jer


UI interface: 
- chatbot

Programing Language: 
- Python

Libraries and Framework: 
- Google Maps API Python Client:
- Natural Language Processing (NLP) Library: 
- Dialog Management Framework:
- Web Framework: 
- cloud force
- Git Version Control


Using an AI chatbot on the left side of the screen with a google map on the right side of the screen, we can chat to the chatbot asking for the location of whatever address we input, it would show us the area of the surroundings providing us with details of the location - like the gas stations around, schools, parks, companies, restaurants, cafes, bus stops, etc.
The AI would then group all this information together giving us a breif overview of the area telling us about the location - if it is a good fit for a person to live, or a family to live and it would ask for potential suggestions if needed. The AI would also provide potential suggesstions about the location - if it is a good fit for a person to live in the surrounding area. The AI would also provide crime statistics about the location - using historical data about the area. In a nutshell, it would tells us about the public areas around, community information (reviews) and form a suggestion/interpretation of whether it is a good fit for a person to live.

# AI Neighborhood Analyzer: Interactive Real Estate Assistant

## Core Concept
An AI-powered web application that combines natural language interaction with geospatial data to provide comprehensive neighborhood analysis for potential residents.

## Key Features

1. Split-Screen Interface
   - Left: AI chatbot interface
   - Right: Interactive Google Maps integration

2. Location Input and Visualization
   - Users input an address via chat
   - Map centers on the location and displays a customizable radius

3. Neighborhood Information Gathering
   - AI collects and categorizes data on:
     - Amenities (gas stations, schools, parks, businesses, restaurants, cafes)
     - Public transportation (bus stops, train stations)
     - Community facilities (libraries, community centers, healthcare)

4. Data Analysis and Interpretation
   - AI processes collected data to provide:
     - Neighborhood overview and character assessment
     - Suitability analysis for different demographics (singles, families, retirees)
     - Lifestyle match predictions based on user preferences

5. Safety and Crime Statistics
   - Integration of historical crime data
   - Visualization of crime hotspots on the map
   - Trend analysis and safety score generation

6. Community Insights
   - Aggregation of online reviews and social media sentiment
   - Local events and community engagement opportunities
   - Neighborhood growth and development projections

7. Personalized Recommendations
   - AI asks for user preferences and priorities
   - Tailored suggestions for housing options within the area
   - Highlights of best-matching sub-neighborhoods or nearby alternatives

8. Interactive Exploration
   - Users can ask specific questions about the neighborhood
   - AI provides context-aware responses and updates map visualizations

9. Comparative Analysis
   - Option to compare multiple neighborhoods side-by-side
   - Scoring system for easy comparison across various factors

10. Future Projections
    - AI-driven predictions on property value trends
    - Upcoming development projects and their potential impact
    - Long-term changes in neighborhood demographics and character


-----------------SUGGESTIONS----------------
Virtual Reality Integration: Allow users to take virtual walks through the neighborhood using street view data.
Environmental Analysis: Include information about air quality, noise levels, and green spaces to give a fuller picture of living conditions.
School District Analyzer: For families, provide detailed information about school districts, including performance metrics and extracurricular activities.
Cost of Living Calculator: Integrate local economic data to give users an idea of the cost of living in the area, including average rents, property prices, and daily expenses.
Cultural and Diversity Insights: Provide information about the cultural makeup of the neighborhood, local cultural events, and diversity statistics.
Historical Context: Offer a brief history of the neighborhood, including how it has changed over time and any significant historical events or landmarks.
Predictive Modeling: Use AI to predict how the neighborhood might change in the next 5-10 years based on current trends and planned developments.