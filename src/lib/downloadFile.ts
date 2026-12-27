type DownloadFileArgs = {
  uri: string;
  filename: string;
};

export function downloadFile({ uri, filename }: DownloadFileArgs) {
  const [header, content] = uri.split(',');
  const mimeType = header.slice(5).split(';')[0];
  const bytes = Uint8Array.from(atob(content), (character) =>
    character.charCodeAt(0)
  );
  const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.setAttribute('download', filename);
  document.body.appendChild(a);

  try {
    a.click();
  } finally {
    a.remove();
    // Give the browser time to consume the PDF before releasing its URL.
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
