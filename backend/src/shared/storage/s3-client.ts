import { createHash, createHmac } from 'node:crypto';

export interface ObjectStorageConfig {
  endpoint?: string;
  region: string;
  bucket: string;
  accessKey?: string;
  secretKey?: string;
}

export interface ObjectStorage {
  isConfigured(): boolean;
  putObject(key: string, body: Buffer, contentType: string): Promise<{ sizeBytes: number; provider: 's3' }>;
  getObject(key: string): Promise<{ body: Buffer; contentType: string } | undefined>;
  deleteObject(key: string): Promise<void>;
}

const sha256Hex = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const hmac = (key: Buffer | string, data: string) => createHmac('sha256', key).update(data).digest();

export class S3ObjectStorage implements ObjectStorage {
  private bucketReady = false;
  constructor(private readonly config: ObjectStorageConfig) {}

  isConfigured(): boolean {
    return Boolean(this.config.endpoint && this.config.accessKey && this.config.secretKey);
  }

  private sign(method: string, path: string, payloadHash: string, extraHeaders: Record<string, string> = {}) {
    const endpoint = new URL(this.config.endpoint!);
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.slice(0, 8);
    const headers: Record<string, string> = {
      host: endpoint.host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      ...extraHeaders,
    };
    const sortedKeys = Object.keys(headers).map((k) => k.toLowerCase()).sort();
    const canonicalHeaders = sortedKeys.map((k) => `${k}:${headers[k] ?? headers[Object.keys(headers).find((x) => x.toLowerCase() === k)!]}`).join('\n') + '\n';
    const signedHeaders = sortedKeys.join(';');
    const canonicalRequest = [method, path, '', canonicalHeaders, signedHeaders, payloadHash].join('\n');
    const credentialScope = `${dateStamp}/${this.config.region}/s3/aws4_request`;
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, sha256Hex(canonicalRequest)].join('\n');
    const kDate = hmac(`AWS4${this.config.secretKey!}`, dateStamp);
    const kRegion = hmac(kDate, this.config.region);
    const kService = hmac(kRegion, 's3');
    const kSigning = hmac(kService, 'aws4_request');
    const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex');
    return {
      url: `${endpoint.origin}${path}`,
      headers: {
        ...headers,
        Authorization: `AWS4-HMAC-SHA256 Credential=${this.config.accessKey!}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
      },
    };
  }

  private async ensureBucket(): Promise<void> {
    if (this.bucketReady || !this.isConfigured()) return;
    const path = `/${encodeURIComponent(this.config.bucket)}`;
    const headReq = this.sign('HEAD', path, sha256Hex(''));
    const headRes = await fetch(headReq.url, { method: 'HEAD', headers: headReq.headers });
    if (headRes.status === 200) {
      this.bucketReady = true;
      return;
    }
    const putReq = this.sign('PUT', path, sha256Hex(''));
    const putRes = await fetch(putReq.url, { method: 'PUT', headers: putReq.headers });
    if (putRes.ok || putRes.status === 409) this.bucketReady = true;
  }

  private objectPath(key: string): string {
    const clean = key.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');
    return `/${encodeURIComponent(this.config.bucket)}/${clean}`;
  }

  async putObject(key: string, body: Buffer, contentType: string): Promise<{ sizeBytes: number; provider: 's3' }> {
    await this.ensureBucket();
    const req = this.sign('PUT', this.objectPath(key), sha256Hex(body), { 'content-type': contentType });
    const res = await fetch(req.url, { method: 'PUT', headers: req.headers, body: new Uint8Array(body) });
    if (!res.ok) throw new Error(`S3_PUT_FAILED_${res.status}`);
    return { sizeBytes: body.length, provider: 's3' };
  }

  async getObject(key: string): Promise<{ body: Buffer; contentType: string } | undefined> {
    if (!this.isConfigured()) return undefined;
    const req = this.sign('GET', this.objectPath(key), sha256Hex(''));
    const res = await fetch(req.url, { method: 'GET', headers: req.headers });
    if (res.status === 404) return undefined;
    if (!res.ok) throw new Error(`S3_GET_FAILED_${res.status}`);
    const arrayBuffer = await res.arrayBuffer();
    return { body: Buffer.from(arrayBuffer), contentType: res.headers.get('content-type') || 'application/octet-stream' };
  }

  async deleteObject(key: string): Promise<void> {
    if (!this.isConfigured()) return;
    const req = this.sign('DELETE', this.objectPath(key), sha256Hex(''));
    await fetch(req.url, { method: 'DELETE', headers: req.headers }).catch(() => undefined);
  }
}
