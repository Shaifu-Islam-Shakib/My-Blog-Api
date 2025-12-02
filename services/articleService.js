import Articles from '../models/Articles_model.js'
import databaseConnection from '../db.js'

const exportFunction = {}
async function findArticles({
  page, limit, sortType, sortBy, searchTerm
}) {
    // call article.service for fetching article
  const articleInstance = new Articles(databaseConnection.db.articles)
  let article
  // filter based on search term
 if (searchTerm) {
   article = await articleInstance.search(searchTerm)
 } else {
   article = await articleInstance.find()
 }
  //sorting
  article =await  articleInstance.sort(article,sortType,sortBy)
  
    //pagination
   const {sliceArticle,
     totalItem,
     totalPage,
     hasNext ,
     hasPrev} = await articleInstance.pagination(article,page,limit)
    article = sliceArticle
  return {
    article,
    totalItem,
     totalPage,
     hasNext ,
     hasPrev
  }
  
}

const createArticle = async ({title,body,cover='',authorId}) =>{
  const articleInstance = new Articles(databaseConnection.db.articles)
 const article =  await articleInstance.create({title,body,cover},databaseConnection)

return article
}
const transformed = ({article = []}) => {
 return article.map(article => {
    const transformed = { ...article }
    transformed.author = {
      id: transformed.authorId
    }
    transformed.link = `/articles/${transformed.id}`
    transformed.status = 'draft'
    delete transformed.body
    delete transformed.authorId
    return transformed
  })
}
exportFunction.findArticle = findArticles
exportFunction.transformedObject = transformed;
export  {findArticles,transformed,createArticle}