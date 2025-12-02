//core & nom dependencies
import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import YAML from 'yamljs';
import swaggerUI from 'swagger-ui-express';
import * as OpenApiValidator from 'express-openapi-validator';
//custom dependencies
import databaseConnection from './db.js'
import {findArticles,transformed,createArticle} from './services/articleService.js'
import {preFind} from './middlewear.js'

dotenv.config({ path: './env' });
const app = express();
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  //credentials: true
}));

app.use(morgan('dev'));
app.use(express.json())
const swaggerDocs = YAML.load('./swagger.yaml')
app.use('/docs', swaggerUI.serve, swaggerUI.setup(swaggerDocs))

app.use(
  OpenApiValidator.middleware({
    apiSpec: './swagger.yaml',
  }),
);
// 
app.use((req,res,next) => {
  req.user = {
    id: 999,
    name:'Hasan'
  }
  next()
})

app.get('/api/v1/articles', preFind,async (req, res) => {

  //1. extract query parameter
  const page = req.query.page * 1 || 1;
  const limit = req.query.limit * 1 || 10;
  const sortType = req.query.sort_type || 'asc'
  const sortBy = req.query.sort_by || 'updatedAt'
  const searchTerm = req.query.search || ''
 const key = `movies:page=${page}&limit=${limit}&sortType=${sortType}&sortBy=${sortBy}&search=${searchTerm}`;
console.log('get key',key)


  // sorting
  
    
     
   /* if (sortType === 'asc') {
      if (a[sortBy] > b[sortBy] ) {
        return 1
      } else if (a[sortBy] < b[sortBy]) {
        return -1
      } else {
        return 0
      }
    } else if (sortType === 'dsc') {
      if (b[sortBy] > a[sortBy] ) {
        return 1
      } else if (b[sortBy] < a[sortBy]) {
        return -1
      } else {
        return 0
      }
    } else {
      return 0
    }*/
    
  
  

  let {article,
    totalItem,
     totalPage,
     hasNext ,
     hasPrev} = await findArticles({page,limit,sortType,sortBy,searchTerm})
     
  // generating necessary responses
  article = transformed({article})

  const response = {
    code: 200,
    data: article,
    pagination: {
      page,
      limit,
      totalPage,
      totalItem
    },
    links: {
      self: req.url
      
    }
  };
  
  if (hasPrev) {
    response.pagination.prev = page - 1
    response.links.prev = `/articles?page=${page - 1}&limit=10`
  }
  if (hasNext) {
    response.pagination.next = page + 1
    response.links.next = `/articles?page=${page + 1}&limit=10`
  }
  
  
  
  res.status(200).json(response);
});
app.post('/api/v1/articles', async (req, res) => {
  //step 1: extract body propertirs from request
  
  const {title,body,cover} = req.body
  // step 2: processing the request
 const article = await createArticle({title,body,cover,authorId:req.user.id})
 const response = {
   code:201,
   message: "Article created Successfully",
   data:{
     article
   },
   links:{
     self: `${req.url}/${article.id}`,
     author: `${req.url}/${article.id}/author`,
     comments: `${req.url}/${article.id}/comment`
   }
 }
  res.status(201).json(response);
});
app.post('/api/v1/auth/signup', (req, res) => {
  res.status(200).json({ path: req.url, method: ' post' });
});
app.post('/api/v1/auth/signin', (req, res) => {
  res.status(200).json({ path: req.url, method: ' post' });
});

app.put('/api/v1/articles/:id', (req, res) => {
  res.status(200).json({ path: req.url, method: ' put' });
});
app.patch('/api/v1/articles/:id', (req, res) => {
  res.status(200).json({ path: req.url, method: ' patch' });
});
app.delete('/api/v1/articles/:id', (req, res) => {
  res.status(200).json({ path: req.url, method: ' delete' });
});
app.use((err, req, res, next) => {
  // format error
  res.status(err.status || 500).json({
    message: err.message,
    errors: err.errors,
  });
});

( async () => {
  await databaseConnection.connect()
  
  console.log('database connected')
  app.listen(4000, () => {
  console.log('server is running on port no 4000');
});
})()
