'use client';

import * as React from 'react';
import {useRouter} from 'next/navigation';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import styles from '../page.module.css';

export default function RegisterPage(){

  const router = useRouter();
  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    //get form values
    const firstname = data.get('firstname')?.trim();
    const lastname = data.get('lastname')?.trim();
    const email = data.get('email')?.trim();
    const password = data.get('password');
    const confirmPassword = data.get('confirmPassword');

    if (!firstname || !lastname || !email || !password || !confirmPassword){
      alert('Please fill all required fields.');
      return;
    }

    if (password !== confirmPassword){
      alert('Passwords do not match.');
      return;
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({firstname, lastname, email, password})
      });

      if (!res.ok){
        //log status and raw body to help debug server errors
        const status = res.status;
        const text = await res.text().catch(() => null);
        let parsed = null;
        try {parsed = text ? JSON.parse(text):null} catch (e){
            console.log('Failed to parse response text as JSON', e);
        }
        console.error('Registration error', {status, bodyText: text, bodyJson: parsed});
        alert((parsed && (parsed.error || parsed.message)) || `Registration failed (status ${status})`);
        return;
      }

      const result = await res.json();
      if (result?.data === 'valid'){
        alert('Registration successful');
        //optionally redirect or clear form
      } else {
        alert(result?.message || 'Registration response not valid');
      }

   } catch (e){
      console.error(e);
      alert('Network or server error during registration');
    }
  };

  return (

    <main style={{padding: '16px'}}>

      <header className={styles.header}>
        <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
          <Paper sx={{px: 1, py: 0.5, backgroundColor: '#FFC72C'}}>
            <Typography variant="h6" sx={{fontWeight: 700, color: '#8d0000'}}>
              LOGO
            </Typography>
          </Paper>
        </Box>
        <div className={styles.headerRight}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => router.push('/login')}
            sx={{backgroundColor: '#DA291C', color: '#fff'}}
          >
            Login
          </Button>

        </div>
      </header>

    <Container maxWidth="sm">
      <Box sx={{height: '100vh'}}>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{mt: 1}}>

          <TextField
            margin="normal"
            required
            fullWidth
            id="firstname"
            label="First Name"
            name="firstname"
            autoComplete="given-name"
            autoFocus
          />

          <TextField
            margin="normal"
            required
            fullWidth
            id="lastname"
            label="Last Name"
            name="lastname"
            autoComplete="family-name"
          />

          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="new-password"
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            id="confirmPassword"
            autoComplete="new-password"
          />

          <FormControlLabel
            control={<Checkbox value="remember" color="primary" />}
            label="Remember me"
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{mt: 3, mb: 2}}
          >
            Register
          </Button>

        </Box>
      </Box>
    </Container>
    </main>
  );
}
