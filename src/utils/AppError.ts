class AppError extends Error {
  public isOperational = true;

  constructor(
    public message: string,
    public statusCode: number,
    public data?: any,
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
