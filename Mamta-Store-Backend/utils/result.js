function createResult(error, data) {
    const result = {}
    if (data) {
        result.status = 'success'
        result.data = data
    }
    else {
        result.status = 'error'
        // Convert error object to string if needed
        if (error && typeof error === 'object') {
            result.error = error.message || error.sqlMessage || JSON.stringify(error)
        } else {
            result.error = error || 'Unknown error occurred'
        }
    }
    return result
}

module.exports = { createResult }