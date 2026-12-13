<header class="site-header">
  <div class="wrap masthead">
    <button class="menu-toggle" type="button" aria-label="Navigation menu" aria-expanded="false" aria-controls="menu">
      {% include icon.html name="menu" %}{% include icon.html name="close" %}
    </button>
    <nav id="menu" aria-label="Main">
      <div class="menu-links">
        <span class="nav-slider" aria-hidden="true"></span>
        {% for link in site.data.navigation.main reversed %}
        {% assign path = link.url | prepend: '/' %}
        <a href="{{ path | relative_url }}"{% if page.url == path or path != '/' and page.url contains path %} aria-current="page"{% endif %}><span>{{ link.title }}</span></a>
        {% endfor %}
      </div>
    </nav>
    <a class="brand" href="{{ '/' | relative_url }}" aria-label="{{ site.title }} home">{{ site.title }}</a>
    <a class="back-top" href="#top" aria-label="Back to top" title="Back to top">{% include icon.html name="up" %}</a>
    <button class="theme-toggle" type="button" aria-label="Dark mode" aria-pressed="false" title="Switch color theme">
      {% include icon.html name="moon" %}{% include icon.html name="sun" %}
    </button>
  </div>
</header>
