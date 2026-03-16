const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = env => {
   console.log('--------env=' + Object.entries(env || {}))
   return {
      entry: './src/main.js',
      output: {
         path: '/Users/jiajiewang/code/daypop/pop_backend/src/main/webapp/static/js',
         filename: 'index_bundle.js',
         publicPath: '/'
      },
      devServer: {
         port: 9009,
         historyApiFallback: true,
         hot: true,
         static: {
            directory: path.join(__dirname, 'assets'),
            publicPath: '/assets'
         },
         headers: {
            "Access-Control-Allow-Origin": "*"
         },
         proxy: {
            '/api': {
               target: 'http://localhost:8080',
               changeOrigin: true
            },
            '/login': {
               target: 'http://localhost:8080',
               changeOrigin: true
            },
            '/register': {
               target: 'http://localhost:8080',
               changeOrigin: true
            },
            '/logout': {
               target: 'http://localhost:8080',
               changeOrigin: true
            },
            '/verify-email': {
               target: 'http://localhost:8080',
               changeOrigin: true
            },
            '/oauth2': {
               target: 'http://localhost:8080',
               changeOrigin: true
            }
         }
      },
      module: {
         rules: [
            {
               test: /\.jsx?$/,
               exclude: /node_modules/,
               loader: 'babel-loader'
            },
            {
               test: /\.scss$|\.css$/,
               use: [
                  'style-loader',
                  { loader: 'css-loader', options: { url: false } }
               ]
            }
         ]
      },
      plugins: [
         new HtmlWebpackPlugin({
            template: './src/index.html'
         })
      ],
      resolve: {
         extensions: ['.js', '.jsx']
      }
   }
}

