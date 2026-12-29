-- Only run on a fresh PostgreSQL volume. The app owns its database, not the cluster.
\getenv app_password KALO_DB_PASSWORD
CREATE ROLE kalo LOGIN PASSWORD :'app_password';
ALTER DATABASE kalo OWNER TO kalo;
