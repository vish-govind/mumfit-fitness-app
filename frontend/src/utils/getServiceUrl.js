export function getServiceUrl(port, explicitEnvVar) {
  if (explicitEnvVar) {
    return explicitEnvVar;
  }

  if (globalThis.window !== undefined) {
    const host = globalThis.window.location.hostname;
    const githubDevHostPattern = /^(.*)-\d+\.app\.github\.dev$/;
    const match = githubDevHostPattern.exec(host);

    if (match) {
      return `https://${match[1]}-${port}.app.github.dev`;
    }
  }

  return `http://localhost:${port}`;
}
