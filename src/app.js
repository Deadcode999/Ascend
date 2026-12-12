import e from 'express'

const app = e()

app.use(e.urlencoded({extended:true}))
app.use(e.json)
app.use(cookie-parser)



export {app}
