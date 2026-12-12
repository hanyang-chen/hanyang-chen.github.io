<h1 id="projects">Projects</h1>

<ol class="papers">
  {% for project in site.data.projects.main %}
  <li class="paper project">
    {% if project.video %}
    <video class="figure" src="{{ project.video | relative_url }}" aria-label="{{ project.title | escape }}"
      autoplay muted loop playsinline disablepictureinpicture disableremoteplayback tabindex="-1"
      preload="metadata"{% if project.image %} poster="{{ project.image | relative_url }}"{% endif %}></video>
    {% elsif project.image %}
    <img class="figure" src="{{ project.image | relative_url }}" alt="{{ project.title }}">
    {% endif %}
    <div>
      <div class="venue"><span class="venue-label">{{ project.year }}</span><span class="project-tags">{{ project.tags | join: ' · ' }}</span></div>
      <h3>{% if project.page %}<a href="{{ project.page }}">{{ project.title }}</a>{% else %}{{ project.title }}{% endif %}</h3>
      <div class="project-description">{{ project.description }}</div>
      {% if project.page or project.code or project.pdf %}
      <div class="resources">
        {% if project.page %}<a href="{{ project.page }}">Project page</a>{% endif %}
        {% if project.code %}<a href="{{ project.code }}">Code</a>{% endif %}
        {% if project.pdf %}<a href="{{ project.pdf }}">Paper</a>{% endif %}
      </div>
      {% endif %}
    </div>
  </li>
  {% endfor %}
</ol>
