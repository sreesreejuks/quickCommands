# kubectl common flags

Flags are command-specific unless global. Check kubectl COMMAND --help.

```text
# Namespace and context
-n [NAMESPACE]
--namespace=[NAMESPACE]
-A / --all-namespaces
--context=[CONTEXT]
--kubeconfig=[FILE]
--cluster=[CLUSTER]
--user=[USER]

# Output
-o wide
-o yaml
-o json
-o name
-o jsonpath='[EXPRESSION]'
-o custom-columns=[COLUMNS]
-o go-template='[TEMPLATE]'
--no-headers
--show-labels
--sort-by=[FIELD]

# Selection
-l [KEY=VALUE]
--selector=[KEY=VALUE]
--field-selector=[FIELD=VALUE]
--all
-L [LABEL_KEY]

# Manifests and validation
-f [FILE_OR_DIRECTORY]
-f -
-k [DIRECTORY]
-R / --recursive
--save-config
--server-side
--field-manager=[NAME]
--dry-run=client
--dry-run=server
--dry-run=none
--validate=strict
--validate=warn
--validate=ignore

# Containers and creation
-i / --stdin
-t / --tty
-it
-c [CONTAINER]
--image=[IMAGE]
--image-pull-policy=[POLICY]
--replicas=[COUNT]
--restart=[POLICY]
--env=[KEY=VALUE]
--labels=[KEY=VALUE]
--command
--requests=[RESOURCES]
--limits=[RESOURCES]

# Networking and scaling
--port=[PORT]
--target-port=[PORT]
--protocol=[PROTOCOL]
--type=ClusterIP
--type=NodePort
--type=LoadBalancer
--type=ExternalName
--address=[ADDRESS]
--min=[COUNT]
--max=[COUNT]
--cpu-percent=[PERCENTAGE]

# Logs
-f / --follow
-p / --previous
--tail=[COUNT]
--since=[DURATION]
--since-time=[TIMESTAMP]
--timestamps
--all-containers=true
--prefix

# Monitoring
-w / --watch
--watch-only
--timeout=[DURATION]
--request-timeout=[DURATION]

# Modification
--overwrite
--type=json
--type=merge
--type=strategic
-p [PATCH]

# Deletion and maintenance
--force
--grace-period=[SECONDS]
--cascade=background
--cascade=foreground
--cascade=orphan
--ignore-not-found
--wait=true
--wait=false
--ignore-daemonsets
--delete-emptydir-data
--disable-eviction

# Rollout
--revision=[NUMBER]
--to-revision=[NUMBER]

# Authentication and debugging
--as=[USER]
--as-group=[GROUP]
--token=[TOKEN]
-v=[LEVEL]
-h / --help
```

Note: -f means file for apply but follow for logs; -p means patch for patch but previous for logs. Avoid force deletion and eviction bypass unless explicitly required. Never store real tokens in notes.
