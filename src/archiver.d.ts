declare module 'archiver' {
  import type {Writable} from 'node:stream';

  export class ZipArchive {
    constructor(options?: {zlib?: {level?: number}});
    on(event: 'error', cb: (err: Error) => void): this;
    pipe<T extends Writable>(dest: T): T;
    file(filepath: string, data: {name: string}): this;
    directory(dirpath: string, destpath: string | false): this;
    glob(
      pattern: string,
      options?: {cwd?: string; dot?: boolean; ignore?: string[]},
      data?: {prefix?: string},
    ): this;
    finalize(): Promise<void>;
  }
}
