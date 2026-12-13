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

```bash
kubectl get pods -A
```

```bash
kubectl get pod nginx-pod -n dev -o yaml
```

```bash
kubectl get deployments -n dev -o wide
```

```bash
kubectl get pods -n dev -l app=nginx
```

```bash
kubectl describe pod nginx-pod -n dev
```

```bash
kubectl create namespace dev
```

```bash
kubectl create deployment frontend --image=nginx -n dev
```

```bash
kubectl run nginx-pod --image=nginx -n dev
```

```bash
kubectl expose deployment frontend --port=80 --target-port=80 -n dev
```

### Configuration

```bash
kubectl apply -f deployment.yaml
```

```bash
kubectl apply -k overlays/dev
```

```bash
kubectl diff -f deployment.yaml
```

```bash
kubectl edit deployment frontend -n dev
```

```bash
kubectl patch deployment frontend -n dev --type=merge -p '{"spec":{"replicas":3}}'
```

```bash
kubectl replace -f deployment.yaml
```

```bash
kubectl label pod nginx-pod app=nginx -n dev
```

```bash
kubectl annotate deployment frontend owner=devops -n dev
```

```bash
kubectl set image deployment/frontend nginx=nginx:stable -n dev
```

```bash
kubectl set env deployment/frontend APP_ENV=dev -n dev
```

```bash
kubectl set resources deployment/frontend --requests=cpu=100m,memory=128Mi -n dev
```

### Scaling and rollout

```bash
kubectl scale deployment frontend --replicas=3 -n dev
```

```bash
kubectl autoscale deployment frontend --min=2 --max=5 --cpu-percent=80 -n dev
```

```bash
kubectl rollout status deployment/frontend -n dev
```

```bash
kubectl rollout history deployment/frontend -n dev
```

```bash
kubectl rollout restart deployment/frontend -n dev
```

```bash
kubectl rollout undo deployment/frontend -n dev
```

```bash
kubectl rollout pause deployment/frontend -n dev
```

```bash
kubectl rollout resume deployment/frontend -n dev
```

### Troubleshooting

```bash
kubectl logs nginx-pod -n dev --tail=100
```

```bash
kubectl logs nginx-pod -n dev -f
```

```bash
kubectl logs nginx-pod -n dev --previous
```

```bash
kubectl exec -it nginx-pod -n dev -- /bin/sh
```

```bash
kubectl attach -it nginx-pod -n dev
```

```bash
kubectl debug nginx-pod -n dev -it --image=busybox
```

```bash
kubectl events -n dev
```

```bash
kubectl top pod -n dev
```

```bash
kubectl top node
```

```bash
kubectl wait --for=condition=Ready pod/nginx-pod -n dev --timeout=60s
```

```bash
kubectl get pods -n dev -w
```

### Networking and transfer

```bash
kubectl port-forward service/backend-svc 8080:80 -n dev
```

```bash
kubectl proxy
```

```bash
kubectl cp dev/nginx-pod:/tmp/example.txt ./example.txt
```

### Context and discovery

```bash
kubectl config view
```

```bash
kubectl config get-contexts
```

```bash
kubectl config current-context
```

```bash
kubectl config use-context dev
```

```bash
kubectl config set-context --current --namespace=dev
```

```bash
kubectl auth can-i get pods -n dev
```

```bash
kubectl auth whoami
```

```bash
kubectl cluster-info
```

```bash
kubectl api-resources
```

```bash
kubectl api-versions
```

```bash
kubectl explain pod.spec.containers
```

```bash
kubectl version
```

```bash
kubectl kustomize overlays/dev
```

```bash
kubectl plugin list
```

```bash
kubectl completion bash
```

```bash
kubectl options
```

```bash
kubectl help get
```

### Changes requiring extra care

These commands modify or disrupt resources; verify the target and intended effect first.

```bash
kubectl delete pod nginx-pod -n dev
```

```bash
kubectl cordon worker-01
```

```bash
kubectl drain worker-01 --ignore-daemonsets
```

```bash
kubectl uncordon worker-01
```

```bash
kubectl taint nodes worker-01 dedicated=dev:NoSchedule
```

```bash
kubectl certificate approve example-csr
```

```bash
kubectl certificate deny example-csr
```

```bash
kubectl auth reconcile -f rbac.yaml
```