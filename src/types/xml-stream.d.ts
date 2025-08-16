declare module 'xml-stream' {
  import { EventEmitter } from 'events';
  import { Readable } from 'stream';

  class XMLStream extends EventEmitter {
    constructor(stream: Readable);
    on(event: string, listener: (...args: any[]) => void): this;
    on(event: `endElement: ${string}`, listener: (item: any) => void): this;
    on(event: 'end', listener: () => void): this;
    on(event: 'error', listener: (error: Error) => void): this;
  }

  export = XMLStream;
}
