The `{navigate}` function is a convenient way to generate URLs pointing to common locations.     
Its `to` parameter takes one of the following values:

| Name         | Description                                                                                                                                   |
|:-------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| current      | The absolute URL of the current page                                                                                                          |
| previous     | The absolute URL of the previous page                                                                                                         |
| index        | The absolute URL of the shop home page                                                                                                        |
| catalog_last | The absolute URL of the last viewed catalog page, product or category. The index page URL is returned if no catalog page has been viewed yet. |

Example:
- return to the shop home page : `<a href="{navigate to='index'}">{intl l="Back to home"}</a>`
- go back to the previous page : `<a href="{navigate to='previous'}">{intl l="Back to home"}</a>`
- reload the current page : `<a href="{navigate to='current'}">{intl l="Reload !"}</a>`


Any other parameter is added to the URL, as with the [`{url}`](./%7Burl%7D) function:  
`{navigate to="current" limit="4"}` => `http://www.example.com/current-page-url.html?limit=4`
