<h1>Blogs</h1>

{% assign posts = site.blogs | sort: 'date' | reverse %}
{% if posts.size > 0 %}
<ul class="post-list">
  {% for post in posts %}
    <li>{% include post-link.html post=post %}</li>
  {% endfor %}
</ul>
{% else %}
<p>Coming soon...</p>
{% endif %}
