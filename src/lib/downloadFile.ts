type DownloadFileArgs = {
  uri: string;
  filename: string;
};

export function downloadFile({ uri, filename }: DownloadFileArgs) {
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = uri;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(uri);
}
