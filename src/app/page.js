'use client';

import * as React from 'react';
import styles from './page.module.css';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import CardMedia from '@mui/material/CardMedia';

import {useRouter} from 'next/navigation';

//weather component
function Weather(){
  const [weather, setWeather] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let cancelled = false;

    async function fetchWeather(lat, lon){
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`;
        const res = await fetch(url); //fetch weather data, using open-meteo.com
        if (!res.ok){
          throw new Error('Failed to fetch weather');
        }
        const json = await res.json(); //parse JSON
        if (!cancelled){
          setWeather(json.current_weather || null); //set weather state
        }
      } catch (e){
        if (!cancelled){
          setError(e.message || 'Error fetching weather');
        }
      } finally {
        if (!cancelled){
          setLoading(false);
        }
      }
    }

    //try get geolocation from browser
    const fallback = () => fetchWeather(53.3498, -6.2603); //Dublin coords
    if (typeof navigator !== 'undefined' && navigator.geolocation){
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude), //on success
        () => fallback(), //on error
        {timeout: 5000} //5 seconds timeout
      );
    } else {
      fallback(); //geolocation not available
    }

    return () => {
      cancelled = true; //cleanup
    };
  }, []);

  // TODO:see if not better emojis (https://emojipedia.org/search?q=weather) 
  // found coorespondance table at https://open-meteo.com/en/docs#weather_variable_documentation
  function weatherEmoji(code){ //map weather code to emoji
    if (code === 0) return '☀️'; //sunny
    if (code === 1 || code === 2 || code === 3) return '🌤️'; //cloudy
    if (code === 45 || code === 48) return '🌫️'; //fog
    if ([51,53,55,56,57].includes(code)) return '🌦️'; //showers
    if ([61,63,65,66,67,80,81,82].includes(code)) return '🌧️'; //rain
    if ([71,73,75,77,85,86].includes(code)) return '❄️'; //snow
    if ([95,96,99].includes(code)) return '⛈️'; //thunderstorm
    return 'Undefined';
  }

  //map weather code to label 
  // found coorespondance table at https://open-meteo.com/en/docs#weather_variable_documentation
  function weatherLabel(code){
    if (code === 0) return 'Clear sky';
    if (code === 1) return 'Mainly clear';
    if (code === 2) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if (code === 45 || code === 48) return 'Fog';
    if ([51,53,55].includes(code)) return 'Drizzle';
    if ([61,63,65].includes(code)) return 'Rain';
    if ([71,73,75,77].includes(code)) return 'Snow';
    if ([80,81,82].includes(code)) return 'Rain showers';
    if ([95,96,99].includes(code)) return 'Thunderstorm';
    return 'Unknown';
  }

  return ( //weather element
    <Paper sx={{p: 2, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {loading ? (
        <Typography variant="h6">Loading weather…</Typography>
      ):error ? (
        <Typography variant="h6" sx={{color: '#d32f2f'}}>Weather error</Typography>
      ):weather ? ( //weather data available
        <Box sx={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Typography variant="h6" sx={{fontWeight: 700}}>
            {weatherEmoji(weather.weathercode)} {Math.round(weather.temperature)}°C
          </Typography>
          <Typography sx={{color: '#666', mt: 1}}>
            {weatherLabel(weather.weathercode)} - Wind {Math.round(weather.windspeed)} km/h
          </Typography>
          <Typography sx={{color: '#999', fontSize: 12, mt: 0.5}}>Updated: {weather.time}</Typography>
        </Box>
      ):(
        <Typography variant="h6">No weather data</Typography>
      )}
    </Paper>
  );
}
export default function Home(){
  const router = useRouter(); //for page redirection
  const [basketItems, setBasketItems] = React.useState([]); //items in shopping cart
  const [products, setProducts] = React.useState([]); //available products

  //function to put an item in cart
  function putInCart(title){
    console.log('putting in cart: ' + title);
    //call putInCart, serverside will read username from session cookie
    fetch(`/api/putInCart?title=${encodeURIComponent(title)}`)
      .then((res) => res.json())
      .then((data) => {
        console.log('cart insert response:', data);
        //reload cart items
        loadCartItems();
      })
      .catch((err) => console.error('putInCart error:', err));
  }

  //load cart items from database
  function loadCartItems(){
    //server will use session cookie to determine username
    fetch('/api/getCart')
      .then((res) => res.json())
      .then((data) => {
        console.log('cart items:', data);
        setBasketItems(data?.data || []);
      })
      .catch((err) => console.error('failed loading cart:', err));
  }

  //load products once
  React.useEffect(() => {
    let exists = true; //to avoi d setting on not existing page
    (async function load(){
      try {
        const res = await fetch('/api/products');
        if (!res.ok){
          return;
        }
        const body = await res.json();
        if (exists){
          setProducts(body?.data || []); //set products if exists
        }
      } catch (err){
        //ignore for now
        console.error('failed loading products', err);
      }
    })(); //call previously defined async function
    return () => {
      exists = false;
    };
  }, []);

  //load cart items on mount (server session determines user)
  React.useEffect(() => {
    loadCartItems();
  }, []);

  return (
    <>
      <CssBaseline />
      <main className={styles.container}>
        <header className={styles.header}>
          <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
            <Paper sx={{px: 1, py: 0.5, backgroundColor: '#FFC72C'}} elevation={0}>
              <Typography variant="h6" component="div" sx={{fontWeight: 700, color: '#8d0000'}}>
                LOGO
              </Typography>
            </Paper>
          </Box>

          <div className={styles.headerCenter}></div>

          <div className={styles.headerRight}>
            <Button
              variant="contained"
              size="small"
              onClick={() => router.push('/view_cart')}
              sx={{ borderColor: '#DA291C', color: '#DA291C', backgroundColor:'#fff'}}

            >
              View cart
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => router.push('/view_cart')}
              sx={{ backgroundColor: '#DA291C', color: '#fff' }}
            >
              Checkout
            </Button>
            <Button
              variant="outlined"
              size="small"
              onClick={() => router.push('/login')}
              sx={{ backgroundColor: '#DA291C', color: '#fff' }}
            >
              👤
            </Button>

          </div>
        </header>


        <section className={styles.mainArea}>
          <Weather />

          <div className={styles.productRow}>
            {products.length === 0 ? (
              <Typography sx={{p: 2}}>No products found.</Typography>
            ):(
              products.map((product) => (
                <Card key={product._id} sx={{width: '100%', minWidth: 240}}>
                  {product.image ? (
                    <Box sx={{height: 140, overflow: 'hidden'}} >
                      <img src={`/images/products/${product.image}`} alt={product.title} style={{height: '100%'}} />
                    </Box>
                  ):(
                    <Box sx={{height: 140, backgroundColor: '#fafafa'}} />
                  )}
                  <CardContent>
                    <Typography variant="h6">{product.title}</Typography>
                    <Typography sx={{color: '#666', mt: 1}}>{product.description}</Typography>
                    <Box sx={{display: 'flex', alignItems: 'center', mt: 1}}>
                      <Typography sx={{fontWeight: 700}}>{typeof product.price === 'number' ? `€${product.price.toFixed(2)}`:product.price}</Typography>
                      <Box sx={{marginLeft: 'auto'}} />
                    </Box>
                  </CardContent>
                  <CardActions>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => putInCart(product.title)}
                      sx={{ backgroundColor: '#DA291C', color: '#fff' }}
                    >
                      Add to cart
                    </Button>
                  </CardActions>
                </Card>
              ))
            )}
          </div>

        </section>

        <aside className={styles.rightCol}>
          <Paper sx={{p: 2}}>
            <Typography variant="h6" gutterBottom>
              Shopping Cart ({basketItems.length})
            </Typography>
            <Box sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
              {basketItems.length === 0 ? (
                <Typography sx={{color: '#999', fontSize: 14}}>No items in cart</Typography>
              ):(
                basketItems.map((it, i) => (
                  <Paper key={i} sx={{display: 'flex', justifyContent: 'space-between', p: 1}} elevation={0}>
                    <Typography sx={{fontWeight: 600}}>{it.title}</Typography>
                    <Box sx={{display: 'flex', gap: 1, alignItems: 'center'}}>
                      <Typography sx={{fontSize: 12}}>x{it.number || 1}</Typography>
                    </Box>
                  </Paper>
                ))
              )}
            </Box>
            <Button variant="contained" sx={{mt: 1, borderColor: '#DA291C', color: '#DA291C', backgroundColor:'#fff'}} fullWidth onClick={() => router.push('/view_cart')}>
              View cart
            </Button>
            <Button variant="contained" sx={{mt: 1, backgroundColor: '#DA291C', color: '#fff' }} fullWidth onClick={() => router.push('/checkout')}>
              Checkout
            </Button>

          </Paper>
        </aside>

        <footer className={styles.footer}>
          <Typography>Footer</Typography>
        </footer>
      </main>
    </>
  );
}
