/**
 * Error Handling Utilities
 *
 * Centralized error handling and logging system for the application
 */

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum ErrorCategory {
  NETWORK = 'network',
  VALIDATION = 'validation',
  GAME_STATE = 'game_state',
  RENDERING = 'rendering',
  STORAGE = 'storage',
  UNKNOWN = 'unknown',
}

export interface AppError {
  message: string
  code?: string
  severity: ErrorSeverity
  category: ErrorCategory
  timestamp: number
  stack?: string
  metadata?: Record<string, any>
}

class ErrorHandler {
  private errors: AppError[] = []
  private maxErrorsStored = 50
  private errorListeners: ((error: AppError) => void)[] = []

  /**
   * Log an error to the error handler
   */
  logError(
    error: Error | string,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM,
    category: ErrorCategory = ErrorCategory.UNKNOWN,
    metadata?: Record<string, any>
  ): void {
    const appError: AppError = {
      message: typeof error === 'string' ? error : error.message,
      severity,
      category,
      timestamp: Date.now(),
      stack: typeof error === 'string' ? undefined : error.stack,
      metadata,
    }

    // Store error
    this.errors.push(appError)
    if (this.errors.length > this.maxErrorsStored) {
      this.errors.shift() // Remove oldest error
    }

    // Log to console based on severity
    this.logToConsole(appError)

    // Notify listeners
    this.notifyListeners(appError)

    // In production, you might want to send to an error tracking service
    if (process.env.NODE_ENV === 'production') {
      this.sendToErrorService(appError)
    }
  }

  /**
   * Log error to console with appropriate level
   */
  private logToConsole(error: AppError): void {
    const prefix = `[${error.category.toUpperCase()}] [${error.severity.toUpperCase()}]`
    const message = `${prefix} ${error.message}`

    switch (error.severity) {
      case ErrorSeverity.LOW:
        console.info(message, error.metadata)
        break
      case ErrorSeverity.MEDIUM:
        console.warn(message, error.metadata)
        break
      case ErrorSeverity.HIGH:
      case ErrorSeverity.CRITICAL:
        console.error(message, error.metadata)
        if (error.stack) {
          console.error(error.stack)
        }
        break
    }
  }

  /**
   * Send error to external error tracking service
   * Placeholder for integration with services like Sentry, LogRocket, etc.
   */
  private sendToErrorService(error: AppError): void {
    // TODO: Implement error tracking service integration
    // Example: Sentry.captureException(error)
    console.debug('Error would be sent to tracking service:', error)
  }

  /**
   * Subscribe to error events
   */
  onError(callback: (error: AppError) => void): () => void {
    this.errorListeners.push(callback)

    // Return unsubscribe function
    return () => {
      this.errorListeners = this.errorListeners.filter(listener => listener !== callback)
    }
  }

  /**
   * Notify all error listeners
   */
  private notifyListeners(error: AppError): void {
    this.errorListeners.forEach(listener => {
      try {
        listener(error)
      } catch (err) {
        console.error('Error in error listener:', err)
      }
    })
  }

  /**
   * Get all stored errors
   */
  getErrors(): AppError[] {
    return [...this.errors]
  }

  /**
   * Get errors by severity
   */
  getErrorsBySeverity(severity: ErrorSeverity): AppError[] {
    return this.errors.filter(error => error.severity === severity)
  }

  /**
   * Get errors by category
   */
  getErrorsByCategory(category: ErrorCategory): AppError[] {
    return this.errors.filter(error => error.category === category)
  }

  /**
   * Clear all stored errors
   */
  clearErrors(): void {
    this.errors = []
  }

  /**
   * Handle network errors
   */
  handleNetworkError(error: Error, endpoint?: string): void {
    this.logError(error, ErrorSeverity.HIGH, ErrorCategory.NETWORK, {
      endpoint,
      timestamp: new Date().toISOString(),
    })
  }

  /**
   * Handle validation errors
   */
  handleValidationError(message: string, field?: string, value?: any): void {
    this.logError(message, ErrorSeverity.LOW, ErrorCategory.VALIDATION, {
      field,
      value,
    })
  }

  /**
   * Handle game state errors
   */
  handleGameStateError(error: Error, state?: any): void {
    this.logError(error, ErrorSeverity.HIGH, ErrorCategory.GAME_STATE, {
      state,
      timestamp: new Date().toISOString(),
    })
  }

  /**
   * Handle storage errors
   */
  handleStorageError(error: Error, operation?: 'read' | 'write' | 'delete'): void {
    this.logError(error, ErrorSeverity.MEDIUM, ErrorCategory.STORAGE, {
      operation,
    })
  }
}

// Export singleton instance
export const errorHandler = new ErrorHandler()

// Export convenience functions
export const logError = errorHandler.logError.bind(errorHandler)
export const handleNetworkError = errorHandler.handleNetworkError.bind(errorHandler)
export const handleValidationError = errorHandler.handleValidationError.bind(errorHandler)
export const handleGameStateError = errorHandler.handleGameStateError.bind(errorHandler)
export const handleStorageError = errorHandler.handleStorageError.bind(errorHandler)

export default errorHandler
