Thelia usually sets the previous URL by itself, so `{navigate to='previous'}` generates the URL of the page your customer visited before.
You may also want to set it yourself, so that your customers go back to a specific page instead of the one they visited before.

The `{set_previous_url}` function sets the URL of the page which will become the previous page:
`{set_previous_url path='path/to/some/page'}`    
To get possible `{set_previous_url}` parameters, please see the [`{url}`](./%7Burl%7D) function.

You may also want to keep a page from becoming the previous page. To do so, put this call with the `ignore_current` parameter somewhere in the page:
`{set_previous_url ignore_current=1}`

A typical example is the `login` and/or `register` page, where the user should go back to the cart or order page they were on before signing in, not to the login or register page.