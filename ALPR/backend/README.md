# ALPR Backend

## Quick Start

1. Create a Python 3.11 virtual environment.
2. Install dependencies:
   - `pip install -e .[dev]`
3. Copy `.env.example` to `.env` and update values.
4. Run tests:
   - `pytest`
5. Run server:
   - `uvicorn app:app --reload --app-dir src`
