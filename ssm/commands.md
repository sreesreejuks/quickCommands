# AWS Systems Manager (SSM) Quick Commands

Use this section for checking SSM registration, running commands remotely with Run Command, and
configuring the SSM Agent. Run the AWS CLI commands from a machine with AWS credentials for the
right account; run the `systemctl`/`journalctl` commands on the managed server itself.

## Instance Registration

List instances registered with SSM in a region (empty output = no instance is registered):
```bash
aws ssm describe-instance-information --region <region>
```

Show only the ID, ping status and agent version of each registered instance:
```bash
aws ssm describe-instance-information --region <region> --query "InstanceInformationList[].[InstanceId,PingStatus,AgentVersion,IsLatestVersion]" --output table
```

## Run Command

Send a shell command to an instance and print the CommandId (`<instance-id>` is the EC2 instance ID; commands run as root):
```bash
aws ssm send-command --region <region> --instance-ids <instance-id> --document-name AWS-RunShellScript --parameters 'commands=["<command>"]' --query "Command.CommandId" --output text
```

Fetch the status and output of a command (`<command-id>` is the value printed by `send-command`; repeat until the status is no longer `InProgress`):
```bash
aws ssm get-command-invocation --region <region> --command-id <command-id> --instance-id <instance-id> --query "[Status,ResponseCode,StandardOutputContent,StandardErrorContent]" --output text
```

List the most recent commands sent to an instance:
```bash
aws ssm list-commands --region <region> --instance-id <instance-id> --max-results 5
```

Send a command that runs as another user (`<user>` is the OS user, for example the application owner):
```bash
aws ssm send-command --region <region> --instance-ids <instance-id> --document-name AWS-RunShellScript --parameters 'commands=["sudo -u <user> bash -c \"<command>\""]' --query "Command.CommandId" --output text
```

## Run Command from PowerShell

Nested quotes break in PowerShell, so put the parameters in a JSON file (`<file-name>` is a temp file name):
```powershell
@'
{"commands":["sudo -u <user> bash -c '<command>'"]}
'@ | Set-Content -Encoding ascii $env:TEMP\<file-name>.json
```

Send the command using that file (`file://` makes the AWS CLI read the JSON from disk):
```powershell
aws ssm send-command --region <region> --instance-ids <instance-id> --document-name AWS-RunShellScript --parameters file://$env:TEMP\<file-name>.json --query "Command.CommandId" --output text
```

## SSM Agent (on the server)

Check the agent service status:
```bash
sudo systemctl status amazon-ssm-agent
```

Restart the agent (needed after attaching an IAM role/policy or changing proxy settings):
```bash
sudo systemctl restart amazon-ssm-agent
```

Show the last lines of the agent log (look for `AccessDenied`, credential errors or connection timeouts):
```bash
sudo tail -50 /var/log/amazon/ssm/amazon-ssm-agent.log
```

## SSM Agent Proxy

Create/edit the proxy override for the agent (opens an editor; add `[Service]` plus `Environment="http_proxy=http://<proxy-host>:<port>"`, `https_proxy` the same way, and `no_proxy=169.254.169.254` for the instance metadata service):
```bash
sudo systemctl edit amazon-ssm-agent
```

Apply the override and restart the agent:
```bash
sudo systemctl daemon-reload && sudo systemctl restart amazon-ssm-agent
```

Show the environment variables systemd gives the agent (read-only; confirms the proxy settings took effect):
```bash
sudo systemctl show amazon-ssm-agent -p Environment
```

Test that a proxy lets you reach an SSM endpoint (any HTTP status code, even 400/404, means it is reachable; a timeout or `CONNECT tunnel failed` means it is blocked; repeat for `ssm`, `ec2messages` and `ssmmessages`):
```bash
curl -sS -x http://<proxy-host>:<port> --connect-timeout 10 -o /dev/null -w "%{http_code}\n" https://<endpoint>.<region>.amazonaws.com
```

Test the same endpoint without the proxy:
```bash
curl -sS --noproxy '*' --connect-timeout 10 -o /dev/null -w "%{http_code}\n" https://<endpoint>.<region>.amazonaws.com
```

## Environment Checks (on the server)

Show proxy variables set in the current shell:
```bash
env | grep -i proxy
```

Find where a proxy is configured for a user or system-wide:
```bash
grep -i proxy <path-to-env-file> /etc/environment /etc/profile /etc/profile.d/* 2>/dev/null
```
