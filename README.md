# Sandra’s Art — Local Database Setup
This project uses Docker Compose to run a local Postgres database for:
- artwork catalog development
- commission form testing
- schema design for the MVP, API

This ensures all developers use the same database environment 

## Local Database (Docker Compose)

Begin From the project root 

Start the database:

    docker compose up -d


Check container is running:

    docker ps

Connection details:

    Host: localhost

    Port: 5432

    Database: sandra_art_db

    User: sandra_admin

    Password:""


If using Psql 

    psql -h localhost -p 5432 -U sandra_admin -d sandra_art_db

If using Docker

    docker exec -it sandra_art_db psql -U sandra_admin -d sandra_art_db


Migration Schema to create tables

    psql -h localhost -p 5432 -U sandra_admin -d sandra_art_db -f database/migrations/v1_initial_schema.sql

To insert into tables

    psql -h localhost -p 5432 -U sandra_admin -d sandra_art_db -f database/seed/seed_file.sql



To connect with Postgres
     
     psql -h localhost -p 5432 -U sandra_admin -d sandra_art_db

    To see tables in Postgress:
    
        \dt

    To Exit:

        \q

ReStart Database if needed in terminal 

    docker compose down -v

    docker compose up -d

re-run mitagation command 

Stop the database:

    docker compose down
