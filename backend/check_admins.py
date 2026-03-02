from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL and DATABASE_URL.startswith("postgresql+psycopg2://"):
    engine = create_engine(DATABASE_URL)
    with engine.connect() as connection:
        result = connection.execute(text("SELECT email, role FROM users WHERE role = 'admin'"))
        for row in result:
            print(f"Email: {row[0]}, Role: {row[1]}")
else:
    print("DATABASE_URL not found or invalid")
