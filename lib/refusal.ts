/** Thrown anywhere in a route to answer with a message worth showing. */
export class Refusal extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}
