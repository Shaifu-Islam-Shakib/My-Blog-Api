import fs from 'fs/promises'
import path from 'path'

class DataBaseConnection {
  constructor(dbUrl){
    this.db = null ;
    this.dbUrl = dbUrl
    
  }
  async connect () {
    const dataStr = await fs.readFile(this.dbUrl,'utf-8')
    this.db = JSON.parse(dataStr)
  }
  async write () {
    if (this.db) {
      await fs.writeFile(this.dbUrl,JSON.stringify(this.db))
    }
  }
  
}
const rawPath = process.env.DB_URL.split('/');
const databaseConnection = new DataBaseConnection(path.resolve(...rawPath));
// const main = async ()  => {
// const e = new DataBaseConnection(process.env.DB_URL)
// const data = await e.getData()
// data.users.push('hiron')
// e.write()
// }
// main()
export default databaseConnection;