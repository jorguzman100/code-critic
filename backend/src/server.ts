import express from 'express'

const app = express()
const port = 3001

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ready',
        service: 'code-critic-backend'
    })
})

app.listen(port, () => {
    console.log(`🚀 Code Critic API running at http://127.0.0.1:${port}`)
})