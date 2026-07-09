Alembic is listed in requirements.txt for future schema migrations.
For this MVP, tables are auto-created on startup via `Base.metadata.create_all()`
in `app/main.py`. To adopt Alembic later: `alembic init migrations`, point
`sqlalchemy.url` in `alembic.ini` at your `DATABASE_URL`, then
`alembic revision --autogenerate -m "init"` and `alembic upgrade head`.
