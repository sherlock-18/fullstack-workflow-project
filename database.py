# database.py
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from dotenv import load_dotenv

# This line loads all the variables from your .env file
load_dotenv()

# Get the database URL from the environment
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("No DATABASE_URL set. Check your .env file.")

# This is the "engine" that connects SQLAlchemy to your database
engine = create_engine(DATABASE_URL)

# This creates a "session factory"
# Think of a session as a single conversation with your database
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# This is a base class that our database table models will inherit from
Base = declarative_base()

# This is a helper function to get a database session
# We will use this in our API endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()