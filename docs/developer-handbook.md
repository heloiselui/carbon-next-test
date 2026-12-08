# Developer handbook

This guide is for the people who maintain
`carbon-design-system/carbon-next-test`. It covers GitHub App setup, repository
secrets, and the connection to Carbon release workflows.

To install dependencies and run the tests locally, follow the
[README](../README.md).

## Automatic dependency updates

The update job runs only in `carbon-design-system/carbon-next-test` when
`ENABLE_DEPENDENCY_UPDATES` is `true`. These steps are for that repo:

1. Install the Carbon GitHub App with **Contents: write** and **Pull requests:
   write** permissions.
2. Add `APP_ID` and `APP_PRIVATE_KEY` as GitHub Actions repository secrets.
3. Add `ENABLE_DEPENDENCY_UPDATES` as a GitHub Actions repository variable and
   set it to `true`. This enables release-event and manual updates.
4. Run **Update Carbon** manually. Leave `ref` empty to use `v12-beta`, or enter
   a published tag such as `v12.0.0-beta.0`.

The job checks out `main`, checks that all required package versions are on npm,
and updates the catalog and lockfile. It opens or updates a PR from
`chore/update-carbon` to `main`. If there is no change, no new PR is needed. The
App token lets tests run when the update PR is opened or updated.

Once you have checked that CI works, add `Report` as a required check in the
rules for `main`. This blocks merging while that check fails.

Secrets:

| Secret              | Used for                                                      |
| ------------------- | ------------------------------------------------------------- |
| `APP_ID`            | Required for automatic updates. Carbon GitHub App ID          |
| `APP_PRIVATE_KEY`   | Required for automatic updates. Carbon GitHub App private key |
| `SLACK_WEBHOOK_URL` | Optional. Posts failures to Slack                             |

## Optional notifications

Slack notifications are off unless `ENABLE_SLACK_NOTIFICATIONS` is `true`. To
enable them, add that repository variable and the `SLACK_WEBHOOK_URL` secret.
The test workflow sends failure notices for pushes to `main`, manual runs, and
upstream release events in the official repo. It does not send notices for PR
runs. Because `next` publishes on every push, a known upstream failure produces
a notice for every release until it is fixed.

## Connecting upstream

After each v12 beta publish, the `notify-carbon-next-test` job in Carbon's
`release.yml` sends a `carbon-published` event to this repo with the release
tag, such as `v12.0.0-beta.0`. It authenticates as the `carbon-automation`
GitHub App, which is installed on this repo. Nothing is written back to Carbon.

The event starts two workflows. Both reject anything that is not a v12 alpha or
beta tag.

- **Test Carbon next** tests that release (`--ref <tag>`).
- **Update Carbon** opens or updates the dependency update PR (see
  [Automatic dependency updates](#automatic-dependency-updates)).

There is no scheduled check. If an event is missed, the next release's event
catches up, or run either workflow manually.

`repository_dispatch` starts workflows from the default branch only, so changes
to these workflows apply to release events once they are on `main`.

### Unpublished commits

CI tests published releases only. For unpublished packages, run the tests
locally with `--tarballs <dir>` and `--git-ref <source-tag-or-commit>`. Follow
the [README](../README.md#running-locally) for installation and test commands.
