const preFind = (req,res,next) =>{
  const page = req.query.page * 1 || 1;
  const limit = req.query.limit * 1 || 10;
  const sortType = req.query.sort_type || 'asc'
  const sortBy = req.query.sort_by || 'updatedAt'
  const searchTerm = req.query.search || ''
  
  const key = `movies:page=${page}&limit=${limit}&sortType=${sortType}&sortBy=${sortBy}${searchTerm? `&search=${searchTerm}`:""}`;
console.log('middlewear key',key)
next()
}
export {preFind}