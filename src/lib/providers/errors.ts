export class ProviderError extends Error {
  readonly hint?: string;

  constructor(message: string, hint?: string) {
    super(message);
    this.name = "ProviderError";
    this.hint = hint;
  }
}
