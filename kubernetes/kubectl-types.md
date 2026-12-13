# kubectl resource types

```text
TYPE                         SHORT NAME
pods                         po
deployments                  deploy
replicasets                  rs
statefulsets                 sts
daemonsets                   ds
jobs                         -
cronjobs                     cj
replicationcontrollers       rc
services                     svc
endpoints                    ep
endpointslices               -
ingresses                    ing
ingressclasses               -
networkpolicies              netpol
configmaps                   cm
secrets                      -
persistentvolumes            pv
persistentvolumeclaims       pvc
storageclasses               sc
volumeattachments            -
csidrivers                   -
csinodes                     -
nodes                        no
namespaces                   ns
events                       ev
resourcequotas               quota
limitranges                  limits
priorityclasses              pc
runtimeclasses               -
leases                       -
horizontalpodautoscalers     hpa
poddisruptionbudgets         pdb
serviceaccounts              sa
roles                        -
rolebindings                 -
clusterroles                 -
clusterrolebindings          -
certificatesigningrequests   csr
customresourcedefinitions    crd
apiservices                  -
mutatingwebhookconfigurations -
validatingwebhookconfigurations -
validatingadmissionpolicies  -
validatingadmissionpolicybindings -
```

Discover actual resource types, aliases and scope (including CRDs):

```bash
kubectl api-resources
kubectl api-resources --namespaced=true
kubectl api-resources --namespaced=false
```
