<section class="home-section" id="publications">
  <div class="section-heading">
    <h2>Selected Publications</h2>
    <a class="action" href="{{ '/publications/' | relative_url }}">View all {% include icon.html name="right" %}</a>
  </div>
  {% assign papers = site.data.publications.main | concat: site.data.preprints.main %}
  <ol class="papers">
    {% for key in site.data.selected-publications.selected %}
      {% assign paper = papers | where: 'key', key | first %}
      {% if paper %}{% include paper.html paper=paper compact=true %}{% endif %}
    {% endfor %}
  </ol>
</section>
