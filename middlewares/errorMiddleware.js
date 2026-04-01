const globalErrorHandler = (err, req, res, next) => {
    console.error("[Global Error Handler]:", err);
    
    // In Express, when an error is caught, the response status can be set
    const statusCode = err.statusCode || 500;
    const status = err.status || 0; // Maintain project's status protocol (1: success, 0: fail)
    
    res.status(statusCode).json({
        status: status,
        message: err.message || "Internal Server Error",
        // Only include stack trace if it's helpful (optional)
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
};

module.exports = globalErrorHandler;
