require('express-async-errors');  
// additional security packages 

const helmet=require('helmet');
const cors=require('cors');
const xss=require('xss-clean');
const rateLimiter=require('express-rate-limit');




const express=require('express');
const app=express();
const path = require('path');
const {Sen_Info:{MONGO_URL,PORT}}=require('./config/server_config');
const {connectDB}=require('./config/db/connect');
const {route}=require('./routes/api_route');
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded( {extended: true}));

app.set('trust proxy',1);
app.use(rateLimiter({
  windowMs:15*60*1000,
  max:100
}));
app.use(helmet());
app.use(cors());
app.use(xss());


app.use(express.static(path.resolve(__dirname, './client/build')));

// route
app.use('/api',route);

app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
});

const {notFound} = require('./middleware/not-found');
const {errHandlerMiddleware} = require('./middleware/error-handler');
app.use(notFound);  
app.use(errHandlerMiddleware);


const start = async () => {
  try {
    await connectDB(MONGO_URL);
    console.log("DB Connected");
    app.listen(PORT, () =>
      console.log(`Server is listening on port ${PORT}...`)
    );
  } catch (error) {
    console.log(error);
  }
};

start();
