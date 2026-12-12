<h1>Services</h1>

<div class="cv-section">
  <h2 class="section-heading">Conference Reviewer</h2>
  <ul class="timeline cv-list">
  {% for reviewer in site.data.services.reviewers %}
    <li class="cv-item">
      <div class="cv-label">{{ reviewer.year | replace: '-', '–' }}</div>
      <div><a href="{{ reviewer.url }}">{{ reviewer.name }}</a></div>
    </li>
  {% endfor %}
  </ul>
</div>

<div class="cv-section">
  <h2 class="section-heading">Teaching Assistant</h2>
  <ul class="timeline cv-list">
  {% for t in site.data.services.teaching %}
    <li class="cv-item">
      <div class="cv-label">{{ t.semesters }}</div>
      <div>{{ t.course }}</div>
    </li>
  {% endfor %}
  </ul>
</div>
