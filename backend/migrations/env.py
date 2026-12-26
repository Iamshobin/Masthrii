from alembic import context

from app.db import Base, engine

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata,
                      render_as_batch=True)  # batch mode lets SQLite alter tables
    with context.begin_transaction():
        context.run_migrations()
