import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { downloadFile } from './downloadFile';

const pdf = '%PDF-1.4\n%\x80\xff\n%%EOF';
const uri = `data:application/pdf;filename=Life%20Map.pdf;base64,${btoa(pdf)}`;

describe('downloadFile', () => {
  const anchor = {
    style: { display: '' },
    href: '',
    setAttribute: vi.fn(),
    click: vi.fn(),
    remove: vi.fn(),
  };
  const appendChild = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('document', {
      createElement: vi.fn(() => anchor),
      body: { appendChild },
    });
    vi.stubGlobal('window', globalThis);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:pdf-download');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('automatically downloads the returned PDF using a Blob URL and original filename', async () => {
    // The server action resolves asynchronously before the helper is called.
    const result = await Promise.resolve({
      uri,
      filename: 'Mapa da Vida — José.pdf',
    });
    downloadFile(result);

    expect(URL.createObjectURL).toHaveBeenCalledOnce();
    const blob = vi.mocked(URL.createObjectURL).mock.calls[0][0] as Blob;
    expect(blob.type).toBe('application/pdf');
    expect(new Uint8Array(await blob.arrayBuffer())).toEqual(
      Uint8Array.from(pdf, (character) => character.charCodeAt(0))
    );
    expect(appendChild).toHaveBeenCalledWith(anchor);
    expect(anchor.href).toBe('blob:pdf-download');
    expect(anchor.setAttribute).toHaveBeenCalledWith(
      'download',
      result.filename
    );
    expect(anchor.click).toHaveBeenCalledOnce();
    expect(anchor.remove).toHaveBeenCalledOnce();
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledExactlyOnceWith(
      'blob:pdf-download'
    );
  });

  it('keeps multi-megabyte PDF bytes out of the download URL', async () => {
    const largePdf = pdf + 'x'.repeat(3 * 1024 * 1024);
    downloadFile({
      uri: `data:application/pdf;base64,${btoa(largePdf)}`,
      filename: 'Life Map.pdf',
    });

    const blob = vi.mocked(URL.createObjectURL).mock.calls[0][0] as Blob;
    expect(blob.size).toBe(largePdf.length);
    expect(
      Buffer.from(await blob.arrayBuffer()).equals(
        Buffer.from(largePdf, 'latin1')
      )
    ).toBe(true);
    expect(anchor.href).toBe('blob:pdf-download');
    expect(anchor.click).toHaveBeenCalledOnce();
  });

  it('cleans up the temporary anchor and Blob URL if clicking fails', () => {
    anchor.click.mockImplementationOnce(() => {
      throw new Error('Download failed');
    });

    expect(() => downloadFile({ uri, filename: 'Life Map.pdf' })).toThrow(
      'Download failed'
    );
    expect(anchor.remove).toHaveBeenCalledOnce();
    vi.runAllTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledExactlyOnceWith(
      'blob:pdf-download'
    );
  });
});
