# AWS Quick Commands

Use this section for AWS CLI checks. Commands marked "needs `jq`" were written for Linux/macOS/Git Bash but not run on a machine with `jq` yet (install with your package manager, e.g. `sudo apt install jq`); the PowerShell key-length check was run against real secrets, the `node` variant on sample JSON, and the PowerShell copy via a temporary file is untried. Every command needs the right account and region: set
`AWS_DEFAULT_REGION` (or pass `--region`) and `--profile` first, and confirm with
`aws sts get-caller-identity`.

## Account and Region

Check which account and role the CLI is using:
```bash
aws sts get-caller-identity
```

Set the region for the current shell (bash/zsh). `<region>` is the AWS region, e.g. the cluster's region:
```bash
export AWS_DEFAULT_REGION=<region>
```

Set the region for the current shell (PowerShell):
```powershell
$Env:AWS_DEFAULT_REGION="<region>"
```

## Secrets Manager

List secrets in a region whose name contains a text. `<region>` is the region, `<text>` is part of the name:
```bash
aws secretsmanager list-secrets --region <region> --query "SecretList[?contains(Name,'<text>')].{Name:Name,ARN:ARN,LastChanged:LastChangedDate}" --output table
```

Show the key names and value lengths of a JSON secret without printing the values (bash, needs `jq`). `<secret-name>` is the secret, `<region>` its region:
```bash
aws secretsmanager get-secret-value --secret-id <secret-name> --region <region> --query SecretString --output text | jq -r 'to_entries[] | "\(.key): length=\(.value|tostring|length)"'
```

Show the key names and value lengths of a JSON secret without printing the values (PowerShell):
```powershell
$p = aws secretsmanager get-secret-value --secret-id <secret-name> --region <region> --query SecretString --output text | ConvertFrom-Json
$p.PSObject.Properties | ForEach-Object { "{0}: length={1}" -f $_.Name, $_.Value.ToString().Length }
```

Show the key names and value lengths of a JSON secret when `jq` is not installed (bash, uses `node`; tested on sample JSON). `<secret-name>` and `<region>` as above:
```bash
aws secretsmanager get-secret-value --secret-id <secret-name> --region <region> --query SecretString --output text | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);Object.keys(o).sort().forEach(k=>console.log(k+": length="+String(o[k]).length))})'
```

Compare two secrets (for example the same secret in two regions) by key and length (bash, needs `jq`). `<secret-a>`/`<region-a>` and `<secret-b>`/`<region-b>` are the two secrets:
```bash
diff \
  <(aws secretsmanager get-secret-value --secret-id <secret-a> --region <region-a> --query SecretString --output text | jq -r 'to_entries|sort_by(.key)[]|"\(.key): \(.value|tostring|length)"') \
  <(aws secretsmanager get-secret-value --secret-id <secret-b> --region <region-b> --query SecretString --output text | jq -r 'to_entries|sort_by(.key)[]|"\(.key): \(.value|tostring|length)"') \
  && echo "keys and lengths match"
```

Compare two secrets by a hash of the whole value, so any difference shows without printing it (bash). The same placeholders as above:
```bash
for s in "<secret-a> <region-a>" "<secret-b> <region-b>"; do set -- $s; aws secretsmanager get-secret-value --secret-id "$1" --region "$2" --query SecretString --output text | sha256sum | cut -c1-12; done
```

Copy a JSON secret from one region to another as-is (bash/zsh; the value never touches a file). `<source-secret>`/`<source-region>` is where it is read, `<target-secret>`/`<target-region>` where it is written (the target secret must already exist):
```bash
aws secretsmanager put-secret-value --secret-id <target-secret> --region <target-region> \
  --secret-string "$(aws secretsmanager get-secret-value --secret-id <source-secret> --region <source-region> --query SecretString --output text)"
```

Copy a JSON secret from one region to another in PowerShell. Inline `--secret-string` loses the JSON quotes in PowerShell, so go through a temporary file and delete it afterwards (suggested fix, not yet tried):
```powershell
$tmp = New-TemporaryFile
aws secretsmanager get-secret-value --secret-id <source-secret> --region <source-region> --query SecretString --output text | Set-Content -NoNewline -Encoding ascii $tmp
aws secretsmanager put-secret-value --secret-id <target-secret> --region <target-region> --secret-string "file://$($tmp.FullName)"
Remove-Item $tmp
```

Put a JSON value into a secret from the terminal without leaving it in shell history (bash, prompts for the value). `<secret-name>` and `<region>` as above:
```bash
read -rs v && aws secretsmanager put-secret-value --secret-id <secret-name> --region <region> --secret-string "$v"; unset v
```

## IAM

List the policies attached to a role. `<role-name>` is the role:
```bash
aws iam list-attached-role-policies --role-name <role-name>
```

List the OIDC providers registered in the account (used by IRSA roles for EKS):
```bash
aws iam list-open-id-connect-providers
```

Show a role's trust policy. `<role-name>` is the role:
```bash
aws iam get-role --role-name <role-name> --query Role.AssumeRolePolicyDocument
```

## ECR

Show the repository policy of an ECR repository (who may pull). `<repo-name>` is the repository, e.g. `helm/<chart>`; `<region>` its region; `<profile>` the profile of the account that owns it:
```bash
aws ecr get-repository-policy --repository-name <repo-name> --region <region> --profile <profile>
```

## EKS

Add a cluster to your kubeconfig using an admin role. `<region>`, `<cluster-name>` and `<role-arn>` describe the cluster and the role to assume:
```bash
aws eks update-kubeconfig --region <region> --name <cluster-name> --role-arn <role-arn>
```
