export function getServiceUrl(port, explicitEnvVar) {
  if (explicitEnvVar) {
    return explicitEnvVar;
  }

  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const match = host.match(/^(.*)-\d+\.app\.github\.dev$/);

    if (match) {
      return `https://${match[1]}-${port}.app.github.dev`;
    }
  }

  return `http://localhost:${port}`;
}
