# kubectl quick commands

[Types](kubectl-types.md) | [Names](kubectl-names.md) | [Flags](kubectl-flags.md)

## Syntax reference

Square brackets are placeholders, not literal shell syntax.

```text
kubectl [COMMAND] [TYPE] [NAME] [FLAGS]
kubectl get [TYPE] [NAME] [FLAGS]
kubectl describe [TYPE] [NAME] [FLAGS]
kubectl create [TYPE] [NAME] [FLAGS]
kubectl delete [TYPE] [NAME] [FLAGS]
kubectl run [NAME] --image=[IMAGE] [FLAGS]
kubectl expose [TYPE] [NAME] [FLAGS]
kubectl apply -f [FILE] [FLAGS]
kubectl edit [TYPE] [NAME] [FLAGS]
kubectl patch [TYPE] [NAME] [FLAGS]
kubectl replace -f [FILE] [FLAGS]
kubectl diff -f [FILE] [FLAGS]
kubectl label [TYPE] [NAME] [KEY=VALUE] [FLAGS]
kubectl annotate [TYPE] [NAME] [KEY=VALUE] [FLAGS]
kubectl set [SUBCOMMAND] [ARGS] [FLAGS]
kubectl scale [TYPE] [NAME] --replicas=[COUNT] [FLAGS]
kubectl autoscale [TYPE] [NAME] [FLAGS]
kubectl rollout [SUBCOMMAND] [TYPE]/[NAME] [FLAGS]
kubectl logs [POD] [FLAGS]
kubectl exec [POD] [FLAGS] -- [COMMAND]
kubectl attach [POD] [FLAGS]
kubectl debug [TARGET] [FLAGS]
kubectl events [FLAGS]
kubectl top [TYPE] [NAME] [FLAGS]
kubectl wait [TYPE] [NAME] [FLAGS]
kubectl port-forward [TYPE]/[NAME] [PORT_MAPPING] [FLAGS]
kubectl proxy [FLAGS]
kubectl cp [SOURCE] [DESTINATION] [FLAGS]
kubectl cordon [NODE] [FLAGS]
kubectl uncordon [NODE] [FLAGS]
kubectl drain [NODE] [FLAGS]
kubectl taint nodes [NODE] [TAINT] [FLAGS]
kubectl config [SUBCOMMAND] [ARGS] [FLAGS]
kubectl auth [SUBCOMMAND] [ARGS] [FLAGS]
kubectl certificate [SUBCOMMAND] [CSR_NAME] [FLAGS]
kubectl cluster-info [FLAGS]
kubectl api-resources [FLAGS]
kubectl api-versions [FLAGS]
kubectl explain [TYPE].[FIELD] [FLAGS]
kubectl version [FLAGS]
kubectl kustomize [DIRECTORY] [FLAGS]
kubectl plugin [SUBCOMMAND] [FLAGS]
kubectl completion [SHELL] [FLAGS]
kubectl help [COMMAND]
kubectl options
```

## Copy-ready examples

Examples deliberately use concrete sample names for easy copying; substitute your actual resource names, namespace, context and files. Check `kubectl config current-context` before making changes. Copy one command at a time; do not execute the entire page. Metrics commands require Metrics API support; debug and other commands depend on cluster permissions and version.

### Basic

List pods across all namespaces.

```bash
kubectl get pods -A
```

Display the pod manifest in YAML.

```bash
kubectl get pod nginx-pod -n dev -o yaml
```

List deployments with extended columns.

```bash
kubectl get deployments -n dev -o wide
```

List pods matching the app label.

```bash
kubectl get pods -n dev -l app=nginx
```

Display pod details and events.

```bash
kubectl describe pod nginx-pod -n dev
```

Create the dev namespace.

```bash
kubectl create namespace dev
```

Create an nginx deployment.

```bash
kubectl create deployment frontend --image=nginx -n dev
```

Create a standalone nginx pod.

```bash
kubectl run nginx-pod --image=nginx -n dev
```

Expose the deployment via a service.

```bash
kubectl expose deployment frontend --port=80 --target-port=80 -n dev
```

### Configuration

Apply a YAML manifest.

```bash
kubectl apply -f deployment.yaml
```

Apply the dev Kustomize overlay.

```bash
kubectl apply -k overlays/dev
```

Preview manifest differences.

```bash
kubectl diff -f deployment.yaml
```

Edit the deployment interactively.

```bash
kubectl edit deployment frontend -n dev
```

Patch the deployment replica count.

```bash
kubectl patch deployment frontend -n dev --type=merge -p '{"spec":{"replicas":3}}'
```

Replace a resource from a manifest.

```bash
kubectl replace -f deployment.yaml
```

Add a pod label.

```bash
kubectl label pod nginx-pod app=nginx -n dev
```

Add a deployment annotation.

```bash
kubectl annotate deployment frontend owner=devops -n dev
```

Update the container image.

```bash
kubectl set image deployment/frontend nginx=nginx:stable -n dev
```

Set a container environment variable.

```bash
kubectl set env deployment/frontend APP_ENV=dev -n dev
```

Set CPU and memory requests.

```bash
kubectl set resources deployment/frontend --requests=cpu=100m,memory=128Mi -n dev
```

### Scaling and rollout

Scale the deployment to three replicas.

```bash
kubectl scale deployment frontend --replicas=3 -n dev
```

Create a CPU-based horizontal pod autoscaler.

```bash
kubectl autoscale deployment frontend --min=2 --max=5 --cpu-percent=80 -n dev
```

Watch rollout progress.

```bash
kubectl rollout status deployment/frontend -n dev
```

Show rollout revision history.

```bash
kubectl rollout history deployment/frontend -n dev
```

Trigger a rolling restart.

```bash
kubectl rollout restart deployment/frontend -n dev
```

Roll back to the previous revision.

```bash
kubectl rollout undo deployment/frontend -n dev
```

Pause deployment rollouts.

```bash
kubectl rollout pause deployment/frontend -n dev
```

Resume deployment rollouts.

```bash
kubectl rollout resume deployment/frontend -n dev
```

### Troubleshooting

Show the last 100 log lines.

```bash
kubectl logs nginx-pod -n dev --tail=100
```

Stream pod logs.

```bash
kubectl logs nginx-pod -n dev -f
```

Show logs from the previous container instance.

```bash
kubectl logs nginx-pod -n dev --previous
```

Open an interactive shell inside the pod.

```bash
kubectl exec -it nginx-pod -n dev -- /bin/sh
```

Attach to the running container process.

```bash
kubectl attach -it nginx-pod -n dev
```

Add an interactive BusyBox debugging container.

```bash
kubectl debug nginx-pod -n dev -it --image=busybox
```

List namespace events.

```bash
kubectl events -n dev
```

Show pod CPU and memory usage.

```bash
kubectl top pod -n dev
```

Show node CPU and memory usage.

```bash
kubectl top node
```

Wait for the pod to become Ready.

```bash
kubectl wait --for=condition=Ready pod/nginx-pod -n dev --timeout=60s
```

Watch pod changes.

```bash
kubectl get pods -n dev -w
```

### Networking and transfer

Forward local port 8080 to service port 80.

```bash
kubectl port-forward service/backend-svc 8080:80 -n dev
```

Start a local Kubernetes API proxy.

```bash
kubectl proxy
```

Copy a file from the pod to the local machine.

```bash
kubectl cp dev/nginx-pod:/tmp/example.txt ./example.txt
```

### Context and discovery

Display merged kubeconfig with sensitive values redacted by default.

```bash
kubectl config view
```

List configured contexts.

```bash
kubectl config get-contexts
```

Show the active context.

```bash
kubectl config current-context
```

Switch to the dev context.

```bash
kubectl config use-context dev
```

Set the default namespace to dev.

```bash
kubectl config set-context --current --namespace=dev
```

Check permission to get pods in dev.

```bash
kubectl auth can-i get pods -n dev
```

Display the authenticated identity.

```bash
kubectl auth whoami
```

Display cluster information.

```bash
kubectl cluster-info
```

List resource types and aliases.

```bash
kubectl api-resources
```

List supported API versions.

```bash
kubectl api-versions
```

Explain the pod container schema.

```bash
kubectl explain pod.spec.containers
```

Show client and server versions.

```bash
kubectl version
```

Render the Kustomize overlay without applying it.

```bash
kubectl kustomize overlays/dev
```

List installed plugins.

```bash
kubectl plugin list
```

Generate Bash completion code.

```bash
kubectl completion bash
```

Display global options.

```bash
kubectl options
```

Display help for get.

```bash
kubectl help get
```

### Changes requiring extra care

These commands modify or disrupt resources; verify the target and intended effect first.

Delete the specified pod.

```bash
kubectl delete pod nginx-pod -n dev
```

Mark the node unschedulable.

```bash
kubectl cordon worker-01
```

Evict eligible workloads and cordon the node, ignoring DaemonSet pods.

```bash
kubectl drain worker-01 --ignore-daemonsets
```

Mark the node schedulable again.

```bash
kubectl uncordon worker-01
```

Add a NoSchedule taint to the node.

```bash
kubectl taint nodes worker-01 dedicated=dev:NoSchedule
```

Approve the certificate signing request.

```bash
kubectl certificate approve example-csr
```

Deny the certificate signing request.

```bash
kubectl certificate deny example-csr
```

Reconcile RBAC resources from a manifest.

```bash
kubectl auth reconcile -f rbac.yaml
```