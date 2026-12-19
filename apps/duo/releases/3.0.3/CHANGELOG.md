# Changelog

## [3.0.3] - 2026-12-18

### Action required if you use IP Bypass behind a reverse proxy

- Add the proxy's address to `trusted_proxies` in `config/config.php`. Otherwise IP Bypass is not applied and everyone gets the Duo prompt (a warning naming the proxy is logged once per session).
- On the official `owncloud/server` Docker image, replace `/etc/apache2/conf-enabled/remoteip.conf` so Apache only trusts your proxy (`RemoteIPInternalProxy <proxy address>`). With the image's default, clients connecting from the internet can fake their address. Never list a range that also contains clients.
- See "IP Bypass behind a reverse proxy" in the [README](https://github.com/elie195/duo_provider#ip-bypass-behind-a-reverse-proxy).

### Security

- IP Bypass could be spoofed: earlier versions trusted `X-Forwarded-For` from any client. The header is now only honored from `trusted_proxies` and read right to left.
- IPv6 clients could skip Duo when IP Bypass was enabled with an empty network list.
- The Duo `state` value is now checked on the challenge page and can only be used once.

### Added

- "Redirect to Duo automatically?" admin setting (off by default) skips the "Authenticate with Duo" button. After a failed or rejected attempt the button is shown once instead.
- Changes to the Duo settings are written to the ownCloud log with the admin who made them.
- README section "Security considerations": set your Duo application's New User Policy to "Deny access", and note that sessions that skip Duo through IP Bypass or LDAP Bypass can create app passwords that work from anywhere.

### Fixed

- Login loop after approving in Duo ([#28](https://github.com/elie195/duo_provider/issues/28)). Duo now returns to ownCloud's own 2FA challenge page instead of `duo_callback.php`, which fixes pretty URLs, app folders reached through a symlink (such as the Docker image's `custom` folder) and nginx.
- "Show advanced" now reads "Hide advanced" while the advanced options are open.

### Changed

- "Clear settings" asks for confirmation. It also disables the app, so Duo is off for every user until it's re-enabled.
- Users see a generic message when Duo is unavailable; details are in the ownCloud log.
- The Duo SDK's example app and tests are no longer shipped.

### Unchanged requirement

- `'http.cookie.samesite' => 'Lax'` in `config.php` is still required.
