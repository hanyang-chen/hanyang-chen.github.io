{% assign news = site.data.news.items | where_exp: 'item', 'item.hidden != true' %}
{% assign preview_count = 4 %}
{% if news.size > 0 %}
<section class="home-section news">
  <div class="section-heading">
    <h2>News</h2>
    {% if news.size > preview_count %}
    <button class="action news-toggle" type="button" aria-controls="earlier-news" aria-expanded="false">
      <span class="more">All news</span><span class="less">Show less</span>{% include icon.html name="down" %}
    </button>
    {% endif %}
  </div>
  <div id="news-list" class="timeline">
    <ul>
      {% for item in news limit:preview_count %}
      {% include news-item.html %}
      {% endfor %}
    </ul>
    {% if news.size > preview_count %}
    <div class="reveal" id="earlier-news">
      <ul>
        {% for item in news offset:preview_count %}
        {% include news-item.html %}
        {% endfor %}
      </ul>
    </div>
    {% endif %}
  </div>
</section>
{% endif %}
