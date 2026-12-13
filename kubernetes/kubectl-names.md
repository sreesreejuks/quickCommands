# kubectl resource names

Names identify individual resources; they are not fixed CLI keywords. These are illustrative values, not actual cluster inventory.

```text
TYPE                    EXAMPLE NAME
pod                     nginx-pod
deployment              frontend
replicaset              frontend-rs
statefulset             mysql
daemonset               fluentd
service                 backend-svc
namespace               dev
node                    worker-01
configmap               app-config
secret                  db-secret
persistentvolume        data-pv
persistentvolumeclaim   data-pvc
storageclass            gp3
ingress                 frontend-ingress
serviceaccount          app-sa
role                    developer-role
rolebinding             developer-binding
job                     backup-job
cronjob                 daily-backup
networkpolicy           deny-all
```

Discover actual names before copying commands:

```bash
kubectl get pods -A
kubectl get deployments -A
kubectl get namespaces
kubectl get nodes
```

Names can be omitted for listing, or supplied as TYPE NAME or TYPE/NAME. Namespaced resources must be addressed in the correct namespace. Generated pod names may change.
