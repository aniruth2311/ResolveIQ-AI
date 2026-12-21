import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

logger = logging.getLogger("resolveiq.database")

Base = declarative_base()

def get_engine():
    db_url = settings.DATABASE_URL
    try:
        if db_url.startswith("mysql"):
            engine = create_engine(
                db_url,
                pool_pre_ping=True,
                pool_recycle=3600,
                connect_args={"connect_timeout": 2}
            )
            # Test connection
            with engine.connect() as conn:
                pass
            logger.info("Successfully connected to MySQL database.")
            return engine
        else:
            return create_engine(db_url, connect_args={"check_same_thread": False})
    except Exception as e:
        if settings.ALLOW_SQLITE_FALLBACK:
            root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            sqlite_file = os.path.join(root_dir, "resolveiq.db")
            sqlite_url = f"sqlite:///{sqlite_file.replace(os.sep, '/')}"
            logger.warning(
                f"Could not connect to MySQL at {db_url} ({e}). "
                f"Operating with local SQLite fallback: {sqlite_url}"
            )
            return create_engine(
                sqlite_url, 
                connect_args={"check_same_thread": False}
            )
        else:
            logger.error(f"Failed to connect to database: {e}")
            raise

engine = get_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
