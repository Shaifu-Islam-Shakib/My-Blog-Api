
class Articles {
  constructor(articles) {
    this.articles = articles;

  }
  
  async find() {
    return this.articles
    
  }
  async findById(id) {
    return this.articles.find(article => article.id === id)
  }
  async findByProps(props) {
    return this.articles.find(article => article[props] === props)
  }
  async search(term) {
    return this.articles.filter(article => article.title.toLowerCase().includes(term))
  }
  async sort(articles, sortType = 'asc', sortBy = "updatedAt") {
    let result
    if (sortType === 'asc') {
      result = await this.#sortAsc(articles, sortBy)
    } else {
      result = await this.#sortDsc(articles, sortBy)
    }
    return result
  }
  async create(article,databaseConnection) {
    console.log('Article',this.articles )
     article.id = this.articles[this.articles.length -1].id + 1;
 article.createdAt = new Date().toISOString()
  article.updatedAt = new Date().toISOString()
  this.articles.push(article)
  databaseConnection.db.articles = this.articles
    await databaseConnection.write()

     return article
  }
  async pagination(articles, page, limit) {
    let skip = (page * limit) - limit
    let resultedArticle = [...articles]
    let sliceArticle = resultedArticle.slice(skip, skip + limit)
    const totalItem = resultedArticle.length
    const totalPage = Math.ceil(totalItem / limit)
    return {
      sliceArticle,
      totalItem,
      totalPage,
      hasNext: page < totalPage,
      hasPrev: page > 1
    }
  }

  async  #sortAsc(article, sortBy) {
    console.log(sortBy)
    return article.toSorted((a, b) => a[sortBy].toString().localeCompare(b[sortBy].toString()))
  }
  async  #sortDsc(article, sortBy) {
    return article.toSorted((a, b) => b[sortBy].toString().localeCompare(a[sortBy].toString()))
  }
 

}
export default Articles;
