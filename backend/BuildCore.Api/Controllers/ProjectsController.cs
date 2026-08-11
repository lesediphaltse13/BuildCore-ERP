using BuildCore.Api.Data;
using BuildCore.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly AppDbContext _context;
    public ProjectsController(AppDbContext context) { _context = context; }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Project>>> GetAll() => await _context.Projects.ToListAsync();

    [HttpGet("{id}")] public async Task<ActionResult<Project>> GetById(int id)
    {
        var item = await _context.Projects.FindAsync(id);
        return item == null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Project>> Create(Project item)
    {
        _context.Projects.Add(item);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPut("{id}")] public async Task<IActionResult> Update(int id, Project item)
    {
        if (id != item.Id) return BadRequest();
        _context.Entry(item).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")] public async Task<IActionResult> Delete(int id)
    {
        var item = await _context.Projects.FindAsync(id);
        if (item == null) return NotFound();
        _context.Projects.Remove(item);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
