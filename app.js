const express = require('express')
const app = express()
const {open} = require('sqlite')
const sql3 = require('sqlite3')
const path = require('path')
const dbpath = path.join(__dirname, 'covid19India.db')
let connection = null
app.use(express.json())
const connecting = async () => {
  try {
    connection = await open({filename: dbpath, driver: sql3.Database})
    app.listen(3000, () => {
      console.log('Server started')
    })
  } catch (e) {
    process.exit(1)
  }
}
connecting()

app.get('/states/', async (request, response) => {
  const query = `SELECT * FROM state`
  const result = await connection.all(query)
  const update = result.map(each => ({
    stateId: each.state_id,
    stateName: each.state_name,
    population: each.population,
  }))
  response.send(update)
})
app.get('/states/:stateId/', async (request, response) => {
  const {stateId} = request.params
  const query = `select * from state where state_id=${stateId}`
  const result = await connection.get(query)
  response.send({
    stateId: result.state_id,
    stateName: result.state_name,
    population: result.population,
  })
})

app.post('/districts/', async (request, response) => {
  const {districtName, stateId, cases, cured, active, deaths} = request.body
  const query = `insert into district (district_name, state_id,cases,cured,active,deaths)
  values("${districtName}",${stateId},${cases},${cured},${active},${deaths})
  `
  const result = await connection.run(query)
  response.send('District Successfully Added')
})

app.get('/districts/:districtId', async (request, response) => {
  const {districtId} = request.params
  const query = `select * from district where district_id=${districtId}`
  const result = await connection.get(query)
  response.send({
    districtId: result.district_id,
    districtName: result.district_name,
    stateId: result.state_id,
    cases: result.cases,
    cured: result.cured,
    active: result.active,
    deaths: result.deaths,
  })
})

app.delete('/districts/:districtId/', async (request, response) => {
  const {districtId} = request.params
  const query = `delete from district where district_id=${districtId}`
  const result = await connection.run(query)
  console.log(result)
  response.send('District Removed')
})

app.put('/districts/:districtId/', async (request, response) => {
  const {districtId} = request.params
  const {districtName, stateId, cases, cured, active, deaths} = request.body
  const query = `update district set district_name="${districtName}",state_id=${stateId},cases=${cases},cured=${cured},active=${active},deaths=${deaths} where 
  district_id=${districtId}`
  const result = await connection.run(query)
  response.send('District Details Updated')
})

app.get('/states/:stateId/stats/', async (request, response) => {
  const {stateId} = request.params
  const query = `select SUM(cases) as cases,SUM(cured) as cured,SUM(active) as active,SUM(deaths) as deaths from district where state_id=${stateId}`
  const result = await connection.get(query)
  response.send({
    totalCases: result.cases,
    totalCured: result.cured,
    totalActive: result.active,
    totalDeaths: result.deaths,
  })
})

app.get('/districts/:districtId/details/', async (request, response) => {
  const {districtId} = request.params
  const query = `select state_name from state s JOIN district d
  ON s.state_id=d.state_id
where district_id=${districtId}`
  const result = await connection.get(query)
  response.send({stateName: result.state_name})
})
module.exports = app
