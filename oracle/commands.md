# Oracle Quick Commands

Use this section for SQL*Plus connections, connectivity checks, and
post-refresh verification.

## SQL*Plus Connect

Connect with EZConnect (prompts for password, keeps it out of shell history). `<user>` is the DB user, `<host>` the DB or CNAME hostname, `<service-name>` the service/PDB name:
```bash
sqlplus <user>@//<host>:1521/<service-name>
```

Connect with EZConnect on the old 12.1 client, where the plain form gives ORA-12504/ORA-12162/usage text — quote the identifier:
```bash
sqlplus '<user>@"//<host>:1521/<service-name>"'
```

Connect from inside SQL*Plus (avoids command-line argument parsing problems):
```bash
sqlplus /nolog
```
```sql
connect <user>@//<host>:1521/<service-name>
```

Connect with a full descriptor (no EZConnect, no tnsnames.ora needed):
```sql
connect <user>@(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=<host>)(PORT=1521))(CONNECT_DATA=(SERVICE_NAME=<service-name>)))
```

Connect using a TNS alias from `tnsnames.ora` (`<alias>` is the entry name):
```bash
sqlplus <user>@<alias>
```

Show SQL*Plus client version:
```bash
sqlplus -V
```

## Connectivity Checks

Check DNS resolution (and whether the name is a CNAME to an RDS endpoint):
```bash
nslookup <host>
```

Check TCP port 1521 is reachable from Git Bash / Linux:
```bash
timeout 5 bash -c '</dev/tcp/<host>/1521' && echo open || echo closed
```

Check TCP port 1521 is reachable from Windows PowerShell:
```powershell
Test-NetConnection <host> -Port 1521
```

Check the Oracle listener answers (needs Oracle client):
```bash
tnsping <host>:1521/<service-name>
```

## TNS Config

Show where the Oracle client looks for `tnsnames.ora` / `sqlnet.ora`:
```bash
echo $TNS_ADMIN; echo $ORACLE_HOME
```

Find tnsnames.ora and sqlnet.ora on a server:
```bash
find <search-root> -name tnsnames.ora -o -name sqlnet.ora 2>/dev/null
```

Set TNS_ADMIN permanently on a Windows desktop (`<dir>` holds tnsnames.ora; reopen the terminal afterwards):
```
setx TNS_ADMIN <dir>
```

Minimal `tnsnames.ora` entry (use `SERVICE_NAME`, not `SID`, for a PDB/service):
```
<alias> =
  (DESCRIPTION =
    (ADDRESS = (PROTOCOL = TCP)(HOST = <host>)(PORT = 1521))
    (CONNECT_DATA =
      (SERVER = DEDICATED)
      (SERVICE_NAME = <service-name>)
    )
  )
```

## DB Identity (CDB / PDB)

Show database name and unique name (on RDS CDB this is the container, e.g. RDSCDB, not the PDB):
```sql
select name, db_unique_name from v$database;
```

Show which container (PDB) and service you are connected to:
```sql
select sys_context('USERENV','CON_NAME') as container,
       sys_context('USERENV','SERVICE_NAME') as service
from dual;
```

List PDBs and their open mode (may need a DBA account):
```sql
select name, open_mode from v$pdbs;
```

Show full DB version:
```sql
select banner_full from v$version;
```

## Post-Refresh Checks

List accounts that are not OPEN (locked/expired, copied over from the source DB):
```sql
select username, account_status, expiry_date
from dba_users
where account_status <> 'OPEN'
order by username;
```

List database links (may still point at the source environment):
```sql
select owner, db_link, host from dba_db_links;
```

List enabled scheduler jobs (copied jobs may start running in the target):
```sql
select owner, job_name, enabled from dba_scheduler_jobs where enabled = 'TRUE';
```

## JDBC / WebLogic

Find JDBC URLs in a WebLogic domain's datasource files (`<domain-home>` is the domain directory):
```bash
grep -ri "jdbc:oracle" <domain-home>/config/jdbc/
```

Standard thin JDBC URL format for a service name:
```
jdbc:oracle:thin:@//<host>:1521/<service-name>
```

Find JDBC driver jars:
```bash
find <search-root> -name "ojdbc*.jar" 2>/dev/null
```

Read the version of a JDBC driver jar:
```bash
unzip -p <path-to>/ojdbc8.jar META-INF/MANIFEST.MF | grep -i "Implementation-Version"
```

List a desktop Java app jar's config files and bundled drivers:
```bash
jar tf <app>.jar | grep -i "properties\|xml\|\.ora\|ojdbc"
```

Run a desktop Java app jar from a terminal to see the real error:
```bash
java -jar <app>.jar
```

## Shell Housekeeping

Kill suspended (Ctrl+Z) jobs left behind by an interrupted sqlplus (`<n>` is the job number from `jobs`):
```bash
jobs
kill %<n>
```
